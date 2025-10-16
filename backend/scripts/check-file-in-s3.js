const S3StorageService = require('../services/storage/S3StorageService');

async function checkFile() {
  const s3Key = 'item_images/1751385131696-543656422e755d64b7b83257fdafc63f-1760363521843-fbe07d65.webp';
  
  console.log('Checking file in S3:', s3Key);
  
  try {
    const exists = await S3StorageService.exists(s3Key);
    console.log('Exists:', exists);
    
    if (exists) {
      const metadata = await S3StorageService.getMetadata(s3Key);
      console.log('Metadata:', metadata);
      
      // Try to generate pre-signed URL
      const url = await S3StorageService.getPresignedUrl(s3Key, 3600);
      console.log('\nPre-signed URL:', url.substring(0, 100) + '...');
    } else {
      console.log('\nFile NOT found in S3!');
      console.log('Need to re-upload from local files.');
    }
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  process.exit(0);
}

checkFile();

