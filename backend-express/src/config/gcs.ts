import { Storage } from '@google-cloud/storage';
import logger from './logger';

const GCS_PROJECT_ID = process.env.GCS_PROJECT_ID;
const GCS_BUCKET_NAME = process.env.GCS_BUCKET_NAME;
const GCS_CREDENTIALS_JSON = process.env.GCS_CREDENTIALS_JSON;
const GOOGLE_APPLICATION_CREDENTIALS = process.env.GOOGLE_APPLICATION_CREDENTIALS;

function parseCredentials(): Record<string, unknown> | undefined {
  if (GCS_CREDENTIALS_JSON) {
    try {
      return JSON.parse(GCS_CREDENTIALS_JSON);
    } catch (error) {
      logger.error('Failed to parse GCS_CREDENTIALS_JSON:', error);
      return undefined;
    }
  }
  return undefined;
}

export function getGCSBucketName(): string | undefined {
  return GCS_BUCKET_NAME;
}

export function isGCSConfigured(): boolean {
  return Boolean(GCS_BUCKET_NAME);
}

export function getGCSBaseUrl(): string {
  const cdnUrl = process.env.GCS_CDN_URL || process.env.GCS_CUSTOM_DOMAIN;
  if (cdnUrl) {
    return cdnUrl.replace(/\/$/, '');
  }
  return `https://storage.googleapis.com/${GCS_BUCKET_NAME}`;
}

export function createStorageClient(): Storage {
  const credentials = parseCredentials();

  if (credentials) {
    return new Storage({
      projectId: GCS_PROJECT_ID,
      credentials,
    });
  }

  if (GOOGLE_APPLICATION_CREDENTIALS) {
    return new Storage({
      projectId: GCS_PROJECT_ID,
      keyFilename: GOOGLE_APPLICATION_CREDENTIALS,
    });
  }

  // Falls back to Application Default Credentials (ADC)
  return new Storage({
    projectId: GCS_PROJECT_ID,
  });
}

export const storage = createStorageClient();
