import { storage, getGCSBucketName, isGCSConfigured } from '../config/gcs';
import logger from '../config/logger';

async function validateGCS(): Promise<void> {
  try {
    if (!isGCSConfigured()) {
      logger.error('❌ GCS_BUCKET_NAME is not set in environment variables');
      process.exit(1);
    }

    const bucketName = getGCSBucketName()!;
    logger.info(`🔍 Validating Google Cloud Storage configuration...`);
    logger.info(`📦 Bucket: ${bucketName}`);

    // Test 1: List buckets to verify credentials
    const [buckets] = await storage.getBuckets();
    logger.info(`✅ Credentials valid. Found ${buckets.length} bucket(s).`);

    // Test 2: Check if target bucket exists
    const bucket = storage.bucket(bucketName);
    const [exists] = await bucket.exists();
    if (!exists) {
      logger.error(`❌ Bucket "${bucketName}" does not exist.`);
      logger.info(`💡 Create it with: gsutil mb gs://${bucketName}`);
      process.exit(1);
    }
    logger.info(`✅ Bucket "${bucketName}" exists.`);

    // Test 3: Try to write a small test file
    const testFile = bucket.file('system/test-connection.txt');
    await testFile.save('GCS connection test', {
      contentType: 'text/plain',
    });
    logger.info(`✅ Write permission confirmed.`);

    // Test 4: Make the test file public and get URL
    await testFile.makePublic();
    const publicUrl = `https://storage.googleapis.com/${bucketName}/system/test-connection.txt`;
    logger.info(`✅ Public URL generated: ${publicUrl}`);

    // Test 5: Clean up test file
    await testFile.delete();
    logger.info(`✅ Test file cleaned up.`);

    logger.info('🎉 Google Cloud Storage is fully configured and ready!');
    process.exit(0);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logger.error('❌ GCS validation failed:', message);

    if (message.includes('Could not load the default credentials')) {
      logger.info('💡 Set GOOGLE_APPLICATION_CREDENTIALS or GCS_CREDENTIALS_JSON');
    }
    if (message.includes('does not have storage.buckets.list')) {
      logger.info('💡 Service account needs Storage Admin or Storage Object Admin role');
    }

    process.exit(1);
  }
}

validateGCS();
