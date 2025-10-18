/**
 * Setup S3 CORS Configuration
 * 
 * This script configures CORS policy on the S3 bucket to allow
 * frontend requests from the application domain.
 * 
 * Usage:
 *   node scripts/setup-s3-cors.js
 */

require('dotenv').config();
const { S3Client, PutBucketCorsCommand, GetBucketCorsCommand } = require('@aws-sdk/client-s3');

const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'ru-central1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true,
});

const bucketName = process.env.S3_BUCKET_NAME || process.env.S3_BUCKET || 'fckfsh';

const corsConfiguration = {
  CORSRules: [
    {
      AllowedOrigins: [
        'https://asdajfjasdasldal.ru',
        'https://www.asdajfjasdasldal.ru',
        'http://localhost:5173',
      ],
      AllowedMethods: ['GET', 'HEAD'],
      AllowedHeaders: ['*'],
      ExposeHeaders: ['ETag', 'x-amz-request-id'],
      MaxAgeSeconds: 3600,
    },
  ],
};

async function setupCORS() {
  console.log('🔧 Setting up S3 CORS configuration...');
  console.log(`📦 Bucket: ${bucketName}`);
  console.log(`🌐 Endpoint: ${process.env.S3_ENDPOINT}`);
  console.log('');

  try {
    // Apply CORS configuration
    const putCommand = new PutBucketCorsCommand({
      Bucket: bucketName,
      CORSConfiguration: corsConfiguration,
    });

    await s3Client.send(putCommand);
    console.log('✅ CORS configuration applied successfully!');
    console.log('');

    // Verify CORS configuration
    console.log('🔍 Verifying CORS configuration...');
    const getCommand = new GetBucketCorsCommand({
      Bucket: bucketName,
    });

    const response = await s3Client.send(getCommand);
    console.log('📋 Current CORS rules:');
    console.log(JSON.stringify(response.CORSRules, null, 2));
    console.log('');
    console.log('✅ Setup complete!');
    console.log('');
    console.log('📝 Allowed origins:');
    response.CORSRules[0].AllowedOrigins.forEach(origin => {
      console.log(`   - ${origin}`);
    });

  } catch (error) {
    console.error('❌ Error setting up CORS:');
    console.error(error.message);
    console.error('');
    console.error('💡 Troubleshooting:');
    console.error('   1. Check that your S3 credentials have PutBucketCors permission');
    console.error('   2. Verify the bucket name is correct');
    console.error('   3. Check that the endpoint is accessible');
    console.error('   4. Some S3 providers may not support CORS API - use web console instead');
    process.exit(1);
  }
}

setupCORS();
