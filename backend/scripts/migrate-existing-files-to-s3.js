#!/usr/bin/env node

/**
 * Direct File Migration Script
 * 
 * Scans the uploads directory and migrates all files to S3.
 * This script bypasses database lookups and works directly with filesystem.
 */

require('dotenv').config();
const path = require('path');
const fs = require('fs').promises;
const { sequelize } = require('../models');
const S3StorageService = require('../services/storage/S3StorageService');

const UPLOADS_DIR = path.join(__dirname, '../uploads');

// Helper functions for colored output
const colors = {
  success: (text) => `\x1b[32m${text}\x1b[0m`,
  error: (text) => `\x1b[31m${text}\x1b[0m`,
  info: (text) => `\x1b[36m${text}\x1b[0m`,
  warn: (text) => `\x1b[33m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

console.log('\n' + '='.repeat(60));
console.log(colors.bold('  DIRECT S3 MIGRATION'));
console.log('='.repeat(60) + '\n');

/**
 * Get MIME type from file extension
 */
function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.glb': 'model/gltf-binary',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Determine category from file path
 */
function getCategoryFromPath(filePath) {
  if (filePath.includes('avatars')) return 'avatars';
  if (filePath.includes('logos')) return 'logos';
  if (filePath.includes('news')) return 'news';
  if (filePath.includes('items/models') || filePath.includes('items\\models')) return 'item_models';
  if (filePath.includes('items/images') || filePath.includes('items\\images')) return 'item_images';
  return 'avatars'; // default
}

/**
 * Recursively scan directory for files
 */
async function scanDirectory(dirPath, fileList = []) {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    
    if (entry.isDirectory()) {
      await scanDirectory(fullPath, fileList);
    } else {
      fileList.push(fullPath);
    }
  }
  
  return fileList;
}

/**
 * Main migration function
 */
async function migrateFiles() {
  try {
    await sequelize.authenticate();
    console.log(colors.success('✓ Database connected\n'));

    // Step 1: Scan uploads directory
    console.log(colors.info('📂 Step 1: Scanning uploads directory...'));
    const allFiles = await scanDirectory(UPLOADS_DIR);
    console.log(colors.success(`  ✓ Found ${allFiles.length} files\n`));

    if (allFiles.length === 0) {
      console.log(colors.warn('⚠️  No files to migrate\n'));
      return;
    }

    // Step 2: Upload each file to S3
    console.log(colors.info('☁️  Step 2: Uploading files to S3...\n'));

    let successCount = 0;
    let errorCount = 0;
    const errors = [];

    for (let i = 0; i < allFiles.length; i++) {
      const filePath = allFiles[i];
      const fileName = path.basename(filePath);
      const relativePath = path.relative(UPLOADS_DIR, filePath);
      const category = getCategoryFromPath(relativePath);

      try {
        // Read file
        const fileBuffer = await fs.readFile(filePath);
        const stats = await fs.stat(filePath);
        const mimeType = getMimeType(fileName);

        // Upload to S3
        const { s3Key, size } = await S3StorageService.upload(fileBuffer, {
          category,
          fileName: fileName,
          mimeType,
        });

        successCount++;
        
        // Progress indicator
        if ((i + 1) % 10 === 0 || i === allFiles.length - 1) {
          const progress = ((i + 1) / allFiles.length * 100).toFixed(1);
          console.log(colors.info(`  Progress: ${progress}% (${i + 1}/${allFiles.length})`));
        }

        console.log(colors.success(`  ✓ ${category}/${fileName} → ${s3Key}`));

      } catch (error) {
        errorCount++;
        errors.push({ file: relativePath, error: error.message });
        console.error(colors.error(`  ✗ Failed: ${fileName} - ${error.message}`));
      }
    }

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log(colors.bold(colors.success('  MIGRATION COMPLETE')));
    console.log('='.repeat(60));
    console.log(colors.success(`  ✓ Successfully uploaded: ${successCount} files`));
    
    if (errorCount > 0) {
      console.log(colors.error(`  ✗ Failed: ${errorCount} files`));
      console.log('\n' + colors.warn('Failed files:'));
      errors.forEach(({ file, error }) => {
        console.log(colors.warn(`  - ${file}: ${error}`));
      });
    }
    
    console.log('='.repeat(60) + '\n');

    console.log(colors.info('📝 Next steps:'));
    console.log(colors.info('  1. Verify files in S3 bucket'));
    console.log(colors.info('  2. Update database references to use S3 URLs'));
    console.log(colors.info('  3. Test file access from frontend'));
    console.log(colors.info('  4. After 7 days, local files will be auto-cleaned\n'));

  } catch (error) {
    console.error('\n' + colors.error('❌ Migration failed:'));
    console.error(colors.error(error.stack));
    process.exit(1);
  }
}

// Run migration
migrateFiles()
  .then(() => {
    console.log(colors.success('✅ Migration script completed successfully\n'));
    process.exit(0);
  })
  .catch((error) => {
    console.error(colors.error('❌ Migration script failed:'), error);
    process.exit(1);
  });

