import crypto from 'crypto';

export function computeContentHash(buffer: Buffer): string {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function computeObjectPath(hash: string, variant: string, ext: string): string {
  const prefix = hash.slice(0, 4);
  return `image-service/${prefix}/${hash}/${variant}.${ext}`;
}
