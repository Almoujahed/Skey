import sharp from 'sharp';
import { ProcessedImage } from '../types';

const IMAGE_QUALITY = 85;
const MAX_WIDTH = 1200;
const DEFAULT_FORMAT = (process.env.IMAGE_DEFAULT_FORMAT || 'webp').toLowerCase();

function applyEncoding(pipeline: sharp.Sharp, format: string): sharp.Sharp {
  if (format === 'avif') {
    return pipeline.avif({ quality: IMAGE_QUALITY, effort: 4 });
  }
  return pipeline.webp({ quality: IMAGE_QUALITY, effort: 4 });
}

export async function compressAndConvert(buffer: Buffer, maxWidth = MAX_WIDTH): Promise<ProcessedImage> {
  const format = DEFAULT_FORMAT === 'avif' ? 'avif' : 'webp';
  const pipeline = applyEncoding(
    sharp(buffer).rotate().resize(maxWidth, undefined, { withoutEnlargement: true, fit: 'inside' }),
    format
  );

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
    size: data.length,
  };
}

export async function generateVariant(
  buffer: Buffer,
  size: number
): Promise<Omit<ProcessedImage, 'size'>> {
  const format = DEFAULT_FORMAT === 'avif' ? 'avif' : 'webp';
  const pipeline = applyEncoding(
    sharp(buffer).resize(size, size, { fit: 'cover', position: 'centre' }),
    format
  );

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
  };
}

export function getDefaultFormat(): string {
  return DEFAULT_FORMAT === 'avif' ? 'avif' : 'webp';
}
