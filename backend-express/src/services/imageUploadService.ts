import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { AppDataSource } from '../config/database';
import { ProductImage } from '../models/ProductImage';
import { skeyDataService } from '../services/skeyDataService';
import { storage, getGCSBaseUrl, getGCSBucketName, isGCSConfigured } from '../config/gcs';
import { getUploadsRoot } from '../config/uploadPath';
import logger from '../config/logger';

const IMAGE_MAX_WIDTH = 1200;
const IMAGE_QUALITY = 85;

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

interface ProcessedImageResult {
  url: string;
  thumbnailUrl: string | null;
  mediumUrl: string | null;
  largeUrl: string | null;
  width: number | null;
  height: number | null;
  fileSize: number | null;
  mimeType: string;
}

interface SaveImageOptions {
  productId: string;
  altText?: string;
  altTextAr?: string;
  sortOrder?: number;
  isPrimary?: boolean;
}

const productImageRepository = () => AppDataSource.getRepository(ProductImage);

export function validateImage(file: MulterFile): void {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
  const maxSize = parseInt(process.env.MAX_FILE_SIZE || '5242880', 10);

  if (!allowedTypes.includes(file.mimetype)) {
    throw new Error(`Invalid image type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, GIF, AVIF`);
  }

  if (file.size > maxSize) {
    throw new Error(`Image too large: ${file.size} bytes. Max allowed: ${maxSize} bytes`);
  }
}

export async function compressAndConvertToWebP(
  buffer: Buffer,
  maxWidth: number = IMAGE_MAX_WIDTH
): Promise<{ buffer: Buffer; width: number; height: number; size: number }> {
  const pipeline = sharp(buffer)
    .rotate() // auto-rotate based on EXIF
    .resize({
      width: maxWidth,
      withoutEnlargement: true,
      fit: 'inside',
    })
    .webp({ quality: IMAGE_QUALITY, effort: 4 });

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
    size: data.length,
  };
}

export async function generateThumbnail(
  buffer: Buffer,
  size: number
): Promise<{ buffer: Buffer; width: number; height: number }> {
  const { data, info } = await sharp(buffer)
    .resize(size, size, { fit: 'cover', position: 'centre' })
    .webp({ quality: IMAGE_QUALITY, effort: 4 })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
  };
}

function generateObjectName(productId: string, suffix?: string): string {
  const uniqueId = uuidv4();
  const base = `products/${productId}/${uniqueId}`;
  return suffix ? `${base}-${suffix}.webp` : `${base}.webp`;
}

// ============================================
// GOOGLE CLOUD STORAGE UPLOAD
// ============================================

export async function uploadToGCS(
  buffer: Buffer,
  objectName: string,
  contentType: string = 'image/webp'
): Promise<string> {
  const bucketName = getGCSBucketName();
  if (!bucketName) {
    throw new Error('GCS_BUCKET_NAME is not configured');
  }

  const bucket = storage.bucket(bucketName);
  const file = bucket.file(objectName);

  await file.save(buffer, {
    contentType,
    metadata: {
      cacheControl: 'public, max-age=31536000',
    },
    resumable: false,
  });

  await file.makePublic();

  return `${getGCSBaseUrl()}/${objectName}`;
}

// ============================================
// LOCAL DISK UPLOAD
// ============================================

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export async function saveToLocalDisk(
  buffer: Buffer,
  relativePath: string
): Promise<string> {
  const uploadsRoot = getUploadsRoot();
  const fullPath = path.join(uploadsRoot, relativePath);
  ensureDir(path.dirname(fullPath));
  await fs.promises.writeFile(fullPath, buffer);
  return `/uploads/${relativePath.replace(/\\/g, '/')}`;
}

export { getUploadsRoot };

// ============================================
// DATABASE SAVE
// ============================================

export async function saveProductImageToDB(
  imageData: ProcessedImageResult,
  options: SaveImageOptions
): Promise<ProductImage> {
  const product = await skeyDataService.getProductById(options.productId);

  if (!product) {
    throw new Error(`Product with id ${options.productId} not found`);
  }

  // If this is the first active image for the product, mark it as primary
  let isPrimary = options.isPrimary ?? false;
  if (!isPrimary) {
    const existingImages = await productImageRepository().count({
      where: { productId: options.productId, isActive: true },
    });
    if (existingImages === 0) {
      isPrimary = true;
    }
  }

  const productImage = productImageRepository().create({
    productId: options.productId,
    imageUrl: imageData.url,
    thumbnailUrl: imageData.thumbnailUrl,
    mediumUrl: imageData.mediumUrl,
    largeUrl: imageData.largeUrl,
    altText: options.altText || null,
    altTextAr: options.altTextAr || null,
    sortOrder: options.sortOrder ?? 0,
    isPrimary,
    isActive: true,
    fileSize: imageData.fileSize,
    width: imageData.width,
    height: imageData.height,
    mimeType: imageData.mimeType,
  });

  return productImageRepository().save(productImage);
}

// ============================================
// MAIN PROCESSOR
// ============================================

export async function processProductImage(
  file: MulterFile,
  options: SaveImageOptions,
  baseUrl: string = ''
): Promise<{ imageRecord: ProductImage; result: ProcessedImageResult }> {
  // 1. Validate
  validateImage(file);

  // 2. Compress & Convert to WebP (primary / large)
  const primary = await compressAndConvertToWebP(file.buffer, IMAGE_MAX_WIDTH);

  // 3. Generate thumbnails
  const thumbnail = await generateThumbnail(file.buffer, 150);
  const medium = await generateThumbnail(file.buffer, 600);

  const primaryObjectName = generateObjectName(options.productId);
  const thumbnailObjectName = generateObjectName(options.productId, 'thumb');
  const mediumObjectName = generateObjectName(options.productId, 'medium');

  let primaryUrl: string;
  let thumbnailUrl: string;
  let mediumUrl: string;

  if (isGCSConfigured()) {
    // 4a. Upload all sizes to Google Cloud Storage
    [primaryUrl, thumbnailUrl, mediumUrl] = await Promise.all([
      uploadToGCS(primary.buffer, primaryObjectName),
      uploadToGCS(thumbnail.buffer, thumbnailObjectName),
      uploadToGCS(medium.buffer, mediumObjectName),
    ]);
  } else {
    // 4b. Fallback: save all sizes to local disk
    [primaryUrl, thumbnailUrl, mediumUrl] = await Promise.all([
      saveToLocalDisk(primary.buffer, primaryObjectName),
      saveToLocalDisk(thumbnail.buffer, thumbnailObjectName),
      saveToLocalDisk(medium.buffer, mediumObjectName),
    ]);

    // Convert relative URLs to absolute URLs if baseUrl provided
    if (baseUrl) {
      primaryUrl = `${baseUrl}${primaryUrl}`;
      thumbnailUrl = `${baseUrl}${thumbnailUrl}`;
      mediumUrl = `${baseUrl}${mediumUrl}`;
    }
  }

  const result: ProcessedImageResult = {
    url: primaryUrl,
    thumbnailUrl,
    mediumUrl,
    largeUrl: primaryUrl,
    width: primary.width,
    height: primary.height,
    fileSize: primary.size,
    mimeType: 'image/webp',
  };

  logger.info(`Uploaded product image for product ${options.productId}: ${primaryUrl}`);

  // 5. Save URL to PostgreSQL
  const imageRecord = await saveProductImageToDB(result, options);

  return { imageRecord, result };
}
