const { S3Client } = require('@aws-sdk/client-s3');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '../.env') });

/**
 * S3 Client Configuration for Cloud.ru S3-compatible storage
 * 
 * Environment variables required:
 * - S3_ENDPOINT: S3 endpoint URL (e.g., https://s3.cloud.ru)
 * - S3_REGION: S3 region (e.g., ru-central-1)
 * - S3_ACCESS_KEY_ID: S3 access key ID
 * - S3_SECRET_ACCESS_KEY: S3 secret access key
 * - S3_BUCKET_NAME: S3 bucket name for file storage
 */

const s3Config = {
  endpoint: process.env.S3_ENDPOINT || 'https://s3.cloud.ru',
  region: process.env.S3_REGION || 'ru-central-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  // Force path-style URLs (required for some S3-compatible services)
  forcePathStyle: true,
  // Additional configuration for cloud.ru S3
  signatureVersion: 'v4',
};

// Initialize S3 client
const s3Client = new S3Client(s3Config);

// Export S3 client and bucket name
module.exports = {
  s3Client,
  bucketName: process.env.S3_BUCKET_NAME || 'project-files',
  tenantId: process.env.S3_TENANT_ID || '6d985bc5-939e-4fc6-99e9-0c2a92c6a0f4',
};

