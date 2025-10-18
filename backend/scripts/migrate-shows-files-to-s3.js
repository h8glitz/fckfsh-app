#!/usr/bin/env node

/**
 * Migrate Shows files (backgrounds and brand icons) to S3
 */

require('dotenv').config();
const path = require('path');
const fs = require('fs').promises;
const { File } = require('../models');
const S3StorageService = require('../services/storage/S3StorageService');

const SHOWS_DIR = path.join(__dirname, '../../frontend/public/shows');

const colors = {
  success: (text) => `\x1b[32m${text}\x1b[0m`,
  error: (text) => `\x1b[31m${text}\x1b[0m`,
  info: (text) => `\x1b[36m${text}\x1b[0m`,
  warn: (text) => `\x1b[33m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

async function getMimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

async function uploadFileToS3(filePath, category, originalName) {
  try {
    const fileBuffer = await fs.readFile(filePath);
    const stats = await fs.stat(filePath);
    const mimeType = await getMimeType(originalName);

    console.log(colors.info(`  Uploading: ${originalName}`));

    // Upload to S3
    const { s3Key, size } = await S3StorageService.upload(fileBuffer, {
      category,
      fileName: originalName,
      mimeType,
    });

    // Create File record (ownerType: 'show', ownerId: 0 for system files)
    await File.create({
      category,
      originalName,
      storedName: s3Key.split('/').pop(),
      mimeType,
      size,
      s3Key,
      s3Url: null,
      migratedAt: new Date(),
      s3Verified: true,
      ownerType: 'show',
      ownerId: 0, // System file
    });

    console.log(colors.success(`  ✓ Uploaded: ${s3Key}`));
    return { s3Key, size };
  } catch (error) {
    console.error(colors.error(`  ✗ Failed to upload ${originalName}: ${error.message}`));
    throw error;
  }
}

async function scanDirectory(dir, baseDir = dir) {
  const files = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const subFiles = await scanDirectory(fullPath, baseDir);
      files.push(...subFiles);
    } else if (entry.isFile()) {
      const relativePath = path.relative(baseDir, fullPath);
      files.push({ fullPath, relativePath, name: entry.name });
    }
  }

  return files;
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log(colors.bold('  MIGRATE SHOWS FILES TO S3'));
  console.log('='.repeat(60) + '\n');

  try {
    // Scan shows directory
    console.log(colors.info('📂 Scanning shows directory...'));
    const allFiles = await scanDirectory(SHOWS_DIR);
    
    // Filter only images
    const imageFiles = allFiles.filter(f => 
      /\.(jpg|jpeg|png|webp|svg)$/i.test(f.name),
    );

    console.log(colors.success(`  ✓ Found ${imageFiles.length} image files\n`));

    if (imageFiles.length === 0) {
      console.log(colors.warn('No files to migrate\n'));
      return;
    }

    let uploadedCount = 0;
    let skippedCount = 0;

    // Group files by category
    const backgrounds = imageFiles.filter(f => f.relativePath.includes('background'));
    const brandIcons = imageFiles.filter(f => f.relativePath.includes('brand_icons'));
    const otherIcons = imageFiles.filter(f => 
      !f.relativePath.includes('background') && 
      !f.relativePath.includes('brand_icons'),
    );

    // Upload backgrounds
    if (backgrounds.length > 0) {
      console.log(colors.info(`\n📸 Uploading ${backgrounds.length} background images...`));
      for (const file of backgrounds) {
        try {
          // Check if already exists
          const existing = await File.findOne({
            where: { 
              originalName: file.name,
              category: 'show_backgrounds',
            },
          });

          if (existing) {
            console.log(colors.warn(`  ⊘ Skipped (exists): ${file.name}`));
            skippedCount++;
            continue;
          }

          await uploadFileToS3(file.fullPath, 'show_backgrounds', file.name);
          uploadedCount++;
        } catch (error) {
          console.error(colors.error(`  ✗ Failed: ${file.name} - ${error.message}`));
        }
      }
    }

    // Upload brand icons
    if (brandIcons.length > 0) {
      console.log(colors.info(`\n🎨 Uploading ${brandIcons.length} brand icons...`));
      for (const file of brandIcons) {
        try {
          const existing = await File.findOne({
            where: { 
              originalName: file.name,
              category: 'show_brand_icons',
            },
          });

          if (existing) {
            console.log(colors.warn(`  ⊘ Skipped (exists): ${file.name}`));
            skippedCount++;
            continue;
          }

          await uploadFileToS3(file.fullPath, 'show_brand_icons', file.name);
          uploadedCount++;
        } catch (error) {
          console.error(colors.error(`  ✗ Failed: ${file.name} - ${error.message}`));
        }
      }
    }

    // Upload other icons (UI elements)
    if (otherIcons.length > 0) {
      console.log(colors.info(`\n🎯 Uploading ${otherIcons.length} UI icons...`));
      for (const file of otherIcons) {
        try {
          const existing = await File.findOne({
            where: { 
              originalName: file.name,
              category: 'show_ui_icons',
            },
          });

          if (existing) {
            console.log(colors.warn(`  ⊘ Skipped (exists): ${file.name}`));
            skippedCount++;
            continue;
          }

          await uploadFileToS3(file.fullPath, 'show_ui_icons', file.name);
          uploadedCount++;
        } catch (error) {
          console.error(colors.error(`  ✗ Failed: ${file.name} - ${error.message}`));
        }
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log(colors.bold(colors.success('  MIGRATION COMPLETE')));
    console.log('='.repeat(60));
    console.log(colors.success(`  ✓ Uploaded: ${uploadedCount} files`));
    console.log(colors.warn(`  ⊘ Skipped: ${skippedCount} files (already exist)`));
    console.log('='.repeat(60) + '\n');

    console.log(colors.info('📝 Next steps:'));
    console.log(colors.info('  1. Update Show model to use File associations'));
    console.log(colors.info('  2. Update adminShowController to generate pre-signed URLs'));
    console.log(colors.info('  3. Test shows in admin panel\n'));

  } catch (error) {
    console.error(colors.error('\n❌ Migration failed:'), error.message);
    console.error(error);
    process.exit(1);
  }
}

main();

