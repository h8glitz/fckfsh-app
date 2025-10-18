const { File } = require('../models');
const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { s3Client, bucketName } = require('../config/s3Config');

async function listAllS3Files(prefix) {
  const files = [];
  let continuationToken = null;

  do {
    const command = new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: prefix,
      ContinuationToken: continuationToken,
    });

    const response = await s3Client.send(command);
    
    if (response.Contents) {
      files.push(...response.Contents);
    }

    continuationToken = response.NextContinuationToken;
  } while (continuationToken);

  return files;
}

async function fixS3Keys() {
  console.log('Fixing S3 key mismatches...\n');
  
  // Get all files from S3
  const s3ImagesRaw = await listAllS3Files('item_images/');
  const s3ModelsRaw = await listAllS3Files('item_models/');
  
  // Create map: base filename -> full s3Key
  const s3ImagesMap = {};
  s3ImagesRaw.forEach(file => {
    // Extract base timestamp (first part before second timestamp)
    const match = file.Key.match(/item_images\/(\d+-[a-f0-9]+-[a-f0-9-]+\.\w+)/);
    if (match) {
      const baseMatch = match[1].match(/^(\d+-[a-f0-9]+)/);
      if (baseMatch) {
        s3ImagesMap[baseMatch[1]] = file.Key;
      }
    }
  });
  
  const s3ModelsMap = {};
  s3ModelsRaw.forEach(file => {
    const match = file.Key.match(/item_models\/(\d+-[a-f0-9]+-[a-f0-9-]+\.\w+)/);
    if (match) {
      const baseMatch = match[1].match(/^(\d+-[a-f0-9]+)/);
      if (baseMatch) {
        s3ModelsMap[baseMatch[1]] = file.Key;
      }
    }
  });
  
  console.log(`S3 images map: ${Object.keys(s3ImagesMap).length} files`);
  console.log(`S3 models map: ${Object.keys(s3ModelsMap).length} files\n`);
  
  // Get all DB files
  const dbImages = await File.findAll({ where: { category: 'item_images' } });
  const dbModels = await File.findAll({ where: { category: 'item_models' } });
  
  console.log(`DB images: ${dbImages.length} files`);
  console.log(`DB models: ${dbModels.length} files\n`);
  
  let updatedCount = 0;
  
  // Fix images
  for (const dbFile of dbImages) {
    const baseMatch = dbFile.originalName.match(/^(\d+-[a-f0-9]+)/);
    if (baseMatch) {
      const baseId = baseMatch[1];
      const correctS3Key = s3ImagesMap[baseId];
      
      if (correctS3Key && correctS3Key !== dbFile.s3Key) {
        console.log(`Updating: ${dbFile.originalName}`);
        console.log(`  Old: ${dbFile.s3Key}`);
        console.log(`  New: ${correctS3Key}\n`);
        
        await dbFile.update({
          s3Key: correctS3Key,
          storedName: correctS3Key.split('/').pop(),
        });
        
        updatedCount++;
      }
    }
  }
  
  // Fix models
  for (const dbFile of dbModels) {
    const baseMatch = dbFile.originalName.match(/^(\d+-[a-f0-9]+)/);
    if (baseMatch) {
      const baseId = baseMatch[1];
      const correctS3Key = s3ModelsMap[baseId];
      
      if (correctS3Key && correctS3Key !== dbFile.s3Key) {
        console.log(`Updating: ${dbFile.originalName}`);
        console.log(`  Old: ${dbFile.s3Key}`);
        console.log(`  New: ${correctS3Key}\n`);
        
        await dbFile.update({
          s3Key: correctS3Key,
          storedName: correctS3Key.split('/').pop(),
        });
        
        updatedCount++;
      }
    }
  }
  
  console.log(`\n✅ Updated ${updatedCount} file records`);
  process.exit(0);
}

fixS3Keys();

