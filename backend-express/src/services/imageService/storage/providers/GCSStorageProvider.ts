import { StorageProvider } from '../../types';
import { createStorageClient, getGCSBaseUrl } from '../../../../config/gcs';

export class GCSStorageProvider implements StorageProvider {
  name = 'gcs';

  constructor(private readonly bucketName: string) {}

  async upload(buffer: Buffer, objectPath: string, contentType: string): Promise<string> {
    const storage = createStorageClient();
    const file = storage.bucket(this.bucketName).file(objectPath);
    await file.save(buffer, {
      contentType,
      metadata: { cacheControl: 'public, max-age=31536000' },
      resumable: false,
    });
    await file.makePublic();
    return `${getGCSBaseUrl()}/${objectPath}`;
  }

  async delete(objectPath: string): Promise<void> {
    const storage = createStorageClient();
    await storage.bucket(this.bucketName).file(objectPath).delete();
  }

  async exists(objectPath: string): Promise<boolean> {
    const [exists] = await createStorageClient()
      .bucket(this.bucketName)
      .file(objectPath)
      .exists();
    return exists;
  }

  getPublicUrl(objectPath: string): string {
    return `${getGCSBaseUrl()}/${objectPath}`;
  }
}
