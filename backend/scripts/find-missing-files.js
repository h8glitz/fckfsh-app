const { File, Item } = require('../models');
const S3StorageService = require('../services/storage/S3StorageService');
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
      files.push(...response.Contents.map(f => f.Key));
    }

    continuationToken = response.NextContinuationToken;
  } while (continuationToken);

  return files;
}

async function findMissingFiles() {
  console.log('Checking for missing files...\n');
  
  // Get all image files from DB
  const dbFiles = await File.findAll({
    where: { category: 'item_images' },
    attributes: ['id', 's3Key', 'originalName'],
  });
  
  console.log(`Found ${dbFiles.length} image files in DB`);
  
  // Get all files from S3
  const s3Files = await listAllS3Files('item_images/');
  console.log(`Found ${s3Files.length} files in S3\n`);
  
  // Find missing files
  const missing = [];
  for (const dbFile of dbFiles) {
    if (!s3Files.includes(dbFile.s3Key)) {
      missing.push(dbFile);
    }
  }
  
  if (missing.length === 0) {
    console.log('✅ All files exist in S3!');
  } else {
    console.log(`❌ Found ${missing.length} missing files:\n`);
    missing.forEach(f => {
      console.log(`  - ${f.originalName}`);
      console.log(`    DB: ${f.s3Key}`);
      console.log(`    ID: ${f.id}\n`);
    });
    
    // Try to find similar files in S3
    console.log('\nLooking for similar files in S3...\n');
    for (const m of missing) {
      // Extract base timestamp from originalName
      const match = m.originalName.match(/^(\d+)-/);
      if (match) {
        const baseTimestamp = match[1];
        const similar = s3Files.filter(s3 => s3.includes(baseTimestamp));
        if (similar.length > 0) {
          console.log(`  ${m.originalName}:`);
          similar.forEach(s => console.log(`    → ${s}`));
          console.log('');
        }
      }
    }
  }
  
  process.exit(0);
}

findMissingFiles();

