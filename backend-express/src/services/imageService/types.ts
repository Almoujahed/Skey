export interface StorageProvider {
  readonly name: string;
  upload(buffer: Buffer, objectPath: string, contentType: string): Promise<string>;
  delete(objectPath: string): Promise<void>;
  exists(objectPath: string): Promise<boolean>;
  getPublicUrl(objectPath: string): string;
}

export type ImageVariant = 'primary' | 'thumbnail' | 'medium' | 'large';

export interface ProcessedImage {
  buffer: Buffer;
  width: number;
  height: number;
  size: number;
}

export interface UploadImageOptions {
  altText?: string;
  metadata?: Record<string, unknown>;
}

export interface ImageAssetMetadata {
  altText?: string;
  [key: string]: unknown;
}

export type StorageProviderName = 'local' | 'gcs' | 's3' | 'r2';
