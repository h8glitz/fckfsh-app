/**
 * S3 Storage Configuration
 * 
 * Configuration for S3-compatible object storage (Cloud.ru S3).
 */

require('dotenv').config();
const { S3Client } = require('@aws-sdk/client-s3');

// S3 Client configuration
const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'ru-central1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true, // Required for some S3-compatible services
});

const bucketName = process.env.S3_BUCKET_NAME || process.env.S3_BUCKET || 'fckfsh';

module.exports = {
  s3Client,
  bucketName,
  
  // S3 credentials
  accessKeyId: process.env.S3_ACCESS_KEY_ID,
  secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  
  // S3 endpoint and region
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'ru-central1',
  
  // Bucket configuration
  bucket: bucketName,
  
  // Upload settings
  maxFileSize: 50 * 1024 * 1024, // 50MB
  allowedMimeTypes: [
    // Images
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    
    // 3D models
    'model/gltf-binary',
    'model/gltf+json',
    'application/octet-stream', // .glb files
    
    // Videos
    'video/mp4',
    'video/webm',
  ],
  
  // Pre-signed URL settings
  presignedUrlExpiration: 3600, // 1 hour in seconds
  
  // Storage folders
  folders: {
    avatars: 'avatars',
    items: {
      images: 'items/images',
      models: 'items/models',
    },
    brands: {
      logos: 'brands/logos',
      images: 'brands/images',
    },
    shows: {
      backgrounds: 'shows/backgrounds',
      icons: 'shows/icons',
    },
    news: {
      images: 'news/images',
      thumbnails: 'news/thumbnails',
    },
  },
};

