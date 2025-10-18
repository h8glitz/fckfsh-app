#!/usr/bin/env node

require('dotenv').config();
const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { s3Client, bucketName } = require('../config/s3Config');

async function listAllFiles(prefix) {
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

async function main() {
  try {
    console.log('\n=== PROVERKA S3 STORAGE ===\n');

    const itemModels = await listAllFiles('item_models/');
    const itemImages = await listAllFiles('item_images/');

    console.log(`3D Modeli (item_models/): ${itemModels.length} faylov`);
    console.log(`Izobrazheniya (item_images/): ${itemImages.length} faylov`);
    console.log(`\nVSEGO: ${itemModels.length + itemImages.length} faylov`);

    // Группируем по базовому имени (без timestamp)
    const modelGroups = {};
    itemModels.forEach(file => {
      const match = file.Key.match(/item_models\/(\d+)-[a-f0-9]+-\d+-[a-f0-9]+\.glb/);
      if (match) {
        const baseId = match[1];
        if (!modelGroups[baseId]) modelGroups[baseId] = [];
        modelGroups[baseId].push(file);
      }
    });

    const imageGroups = {};
    itemImages.forEach(file => {
      const match = file.Key.match(/item_images\/(\d+)-[a-f0-9]+-\d+-[a-f0-9]+\.(png|webp)/);
      if (match) {
        const baseId = match[1];
        if (!imageGroups[baseId]) imageGroups[baseId] = [];
        imageGroups[baseId].push(file);
      }
    });

    console.log('\n=== DUBLIKATY ===\n');
    
    let modelDuplicates = 0;
    Object.keys(modelGroups).forEach(baseId => {
      if (modelGroups[baseId].length > 1) {
        console.log(`Model ${baseId}: ${modelGroups[baseId].length} kopiy`);
        modelDuplicates += modelGroups[baseId].length - 1;
      }
    });

    let imageDuplicates = 0;
    Object.keys(imageGroups).forEach(baseId => {
      if (imageGroups[baseId].length > 1) {
        console.log(`Image ${baseId}: ${imageGroups[baseId].length} kopiy`);
        imageDuplicates += imageGroups[baseId].length - 1;
      }
    });

    console.log(`\nDublikatov modeley: ${modelDuplicates}`);
    console.log(`Dublikatov izobrazheniy: ${imageDuplicates}`);
    console.log(`Vsego dublikatov: ${modelDuplicates + imageDuplicates}`);

  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();

