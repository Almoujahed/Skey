import fs from 'fs/promises';
import path from 'path';
import { StorageProvider } from '../../types';
import { getUploadsRoot, getUploadsPublicPrefix } from '../../../../config/uploadPath';

export class LocalStorageProvider implements StorageProvider {
  name = 'local';

  async upload(buffer: Buffer, objectPath: string, contentType: string): Promise<string> {
    void contentType;
    const fullPath = path.join(getUploadsRoot(), objectPath);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, buffer);
    return `${getUploadsPublicPrefix()}/${objectPath.replace(/\\/g, '/')}`;
  }

  async delete(objectPath: string): Promise<void> {
    await fs.unlink(path.join(getUploadsRoot(), objectPath));
  }

  async exists(objectPath: string): Promise<boolean> {
    try {
      await fs.access(path.join(getUploadsRoot(), objectPath));
      return true;
    } catch {
      return false;
    }
  }

  getPublicUrl(objectPath: string): string {
    return `${getUploadsPublicPrefix()}/${objectPath.replace(/\\/g, '/')}`;
  }
}
