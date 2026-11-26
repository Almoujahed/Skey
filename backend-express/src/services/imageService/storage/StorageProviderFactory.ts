import { StorageProvider } from '../types';
import { LocalStorageProvider } from './providers/LocalStorageProvider';
import { GCSStorageProvider } from './providers/GCSStorageProvider';

export function getActiveStorageProvider(): StorageProvider {
  const bucketName = process.env.GCS_BUCKET_NAME;
  if (bucketName) {
    return new GCSStorageProvider(bucketName);
  }
  return new LocalStorageProvider();
}
