import { AppDataSource } from '../../config/database';
import { ImageAsset } from '../../models/ImageAsset';
import { getActiveStorageProvider } from './storage/StorageProviderFactory';
import { computeContentHash, computeObjectPath } from './hashing/ImageHashService';
import { compressAndConvert, generateVariant, getDefaultFormat } from './processing/ImageProcessor';
import { StorageProvider, UploadImageOptions } from './types';
import logger from '../../config/logger';

interface MulterFileLike {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

export class ImageService {
  private repo() {
    return AppDataSource.getRepository(ImageAsset);
  }

  private validateImage(file: MulterFileLike): void {
    const maxSize = parseInt(process.env.MAX_FILE_SIZE || '5242880', 10);

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new Error(`Invalid image type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, GIF, AVIF`);
    }

    if (file.size > maxSize) {
      throw new Error(`Image too large: ${file.size} bytes. Max allowed: ${maxSize} bytes`);
    }
  }

  async uploadImage(file: MulterFileLike, options?: UploadImageOptions): Promise<ImageAsset> {
    this.validateImage(file);

    const hash = computeContentHash(file.buffer);
    const existing = await this.repo().findOne({ where: { hash } });
    const serverlessDbMode = process.env.VERCEL === '1';

    if (existing) {
      existing.usageCount += 1;
      const meta: any = existing.metadata || {};
      if (serverlessDbMode && !meta.dbPrimary) {
        // Legacy file-based row from before serverless db mode: the file is
        // long gone, but the caller still has the buffer — regenerate the
        // variants and upgrade the row in place so its URLs work again.
        const apiPrefix = process.env.API_PREFIX || '/api/v1';
        const format = getDefaultFormat();
        const [p, t, m] = await Promise.all([
          compressAndConvert(file.buffer),
          generateVariant(file.buffer, 150),
          generateVariant(file.buffer, 600),
        ]);
        existing.provider = 'db';
        existing.mimeType = `image/${format}`;
        existing.primaryUrl = `${apiPrefix}/images/${hash}/file?variant=primary`;
        existing.thumbnailUrl = `${apiPrefix}/images/${hash}/file?variant=thumbnail`;
        existing.mediumUrl = `${apiPrefix}/images/${hash}/file?variant=medium`;
        existing.largeUrl = existing.primaryUrl;
        existing.imageFormat = format;
        existing.metadata = {
          ...meta,
          dbPrimary: p.buffer.toString('base64'),
          dbThumbnail: t.buffer.toString('base64'),
          dbMedium: m.buffer.toString('base64'),
        };
      }
      await this.repo().save(existing);
      return existing;
    }

    const provider = getActiveStorageProvider();
    const format = getDefaultFormat();
    const ext = format;

    const [primary, thumbnail, medium] = await Promise.all([
      compressAndConvert(file.buffer),
      generateVariant(file.buffer, 150),
      generateVariant(file.buffer, 600),
    ]);

    const primaryPath = computeObjectPath(hash, 'primary', ext);
    const thumbnailPath = computeObjectPath(hash, 'thumbnail', ext);
    const mediumPath = computeObjectPath(hash, 'medium', ext);

    // Serverless deployments (Vercel) have an ephemeral/read-only filesystem:
    // files written under /uploads vanish between invocations, so the saved
    // URLs 404 right after a successful upload. In that mode the processed
    // bytes are persisted inside the asset row (jsonb metadata) and served
    // through GET /api/v1/images/:hash/file instead of the static dir.
    if (serverlessDbMode) {
      const apiPrefix = process.env.API_PREFIX || '/api/v1';
      const fileUrl = (variant: string) => `${apiPrefix}/images/${hash}/file?variant=${variant}`;
      const asset = this.repo().create({
        hash,
        originalName: file.originalname,
        mimeType: `image/${format}`,
        sizeBytes: primary.size,
        width: primary.width,
        height: primary.height,
        provider: 'db',
        primaryUrl: fileUrl('primary'),
        thumbnailUrl: fileUrl('thumbnail'),
        mediumUrl: fileUrl('medium'),
        largeUrl: fileUrl('primary'),
        imageFormat: format,
        metadata: {
          altText: options?.altText,
          dbPrimary: primary.buffer.toString('base64'),
          dbThumbnail: thumbnail.buffer.toString('base64'),
          dbMedium: medium.buffer.toString('base64'),
          ...(options?.metadata || {}),
        },
        usageCount: 1,
      });
      logger.info(`Uploaded image asset ${asset.hash} via db (serverless mode)`);
      return this.repo().save(asset);
    }

    const [primaryUrl, thumbnailUrl, mediumUrl] = await Promise.all([
      provider.upload(primary.buffer, primaryPath, `image/${format}`),
      provider.upload(thumbnail.buffer, thumbnailPath, `image/${format}`),
      provider.upload(medium.buffer, mediumPath, `image/${format}`),
    ]);

    const asset = this.repo().create({
      hash,
      originalName: file.originalname,
      mimeType: `image/${format}`,
      sizeBytes: primary.size,
      width: primary.width,
      height: primary.height,
      provider: provider.name,
      primaryUrl,
      thumbnailUrl,
      mediumUrl,
      largeUrl: primaryUrl,
      imageFormat: format,
      metadata: {
        altText: options?.altText,
        storagePaths: {
          primary: primaryPath,
          thumbnail: thumbnailPath,
          medium: mediumPath,
        },
        ...(options?.metadata || {}),
      },
      usageCount: 1,
    });

    logger.info(`Uploaded image asset ${asset.hash} via ${provider.name}`);
    return this.repo().save(asset);
  }

  async getImageByHash(hash: string): Promise<ImageAsset | null> {
    return this.repo().findOne({ where: { hash } });
  }

  async deleteImage(id: string): Promise<ImageAsset | null> {
    const asset = await this.repo().findOne({ where: { id } });
    if (!asset) {
      return null;
    }

    asset.usageCount = Math.max(0, asset.usageCount - 1);
    await this.repo().save(asset);

    if (asset.usageCount === 0) {
      const provider = getActiveStorageProvider();
      await this.deleteStoredFiles(asset, provider);
      await this.repo().softDelete({ id: asset.id });
    }

    return asset;
  }

  private async deleteStoredFiles(asset: ImageAsset, provider: StorageProvider): Promise<void> {
    const storagePaths = (asset.metadata?.storagePaths || {}) as Record<string, string>;
    const paths = [storagePaths.primary, storagePaths.thumbnail, storagePaths.medium].filter(
      Boolean
    );

    for (const objectPath of paths) {
      try {
        await provider.delete(objectPath);
      } catch (error) {
        logger.warn(`Failed to delete stored file ${objectPath}: ${(error as Error).message}`);
      }
    }
  }
}
