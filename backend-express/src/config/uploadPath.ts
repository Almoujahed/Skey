import path from 'path';
import os from 'os';

/**
 * Returns the root directory where uploaded files should be stored.
 * Defaults to a directory outside the project source code:
 *   - Windows: C:\Users\<user>\blinkit-uploads
 *   - Linux/Mac: /home/<user>/blinkit-uploads
 *
 * Override with the UPLOAD_PATH environment variable.
 */
export function getUploadsRoot(): string {
  const envPath = process.env.UPLOAD_PATH;
  if (envPath) {
    return path.resolve(envPath);
  }

  return path.join(os.homedir(), 'blinkit-uploads');
}

/**
 * Returns the public URL prefix for uploaded files.
 */
export function getUploadsPublicPrefix(): string {
  return '/uploads';
}
