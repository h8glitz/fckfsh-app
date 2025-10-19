#!/usr/bin/env node

/**
 * Frontend Files Migration Script
 * Migrates static files from frontend/public to S3
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const path = require('path');
const fs = require('fs').promises;
const { sequelize, File } = require('../models');
const S3StorageService = require('../services/storage/S3StorageService');

const colors = {
  success: (text) => `\x1b[32m${text}\x1b[0m`,
  error: (text) => `\x1b[31m${text}\x1b[0m`,
  info: (text) => `\x1b[36m${text}\x1b[0m`,
  warn: (text) => `\x1b[33m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

console.log('\n' + '='.repeat(60));
console.log(colors.bold('  FRONTEND FILES MIGRATION TO S3'));
console.log('='.repeat(60) + '\n');

async function migrateFrontendFiles() {
  try {
    await sequelize.authenticate();
    console.log(colors.success('✓ Database connected\n'));

    // List of frontend files to migrate
    const frontendFiles = [
      {
        path: path.join(__dirname, '../../frontend/public/3D/Scene.glb'),
        category: 'avatars', // Scene for avatar customization
        name: 'Scene.glb',
        ownerType: 'user', // System file, using user type with ID 0
        ownerId: 0,
      },
    ];

    let migrated = 0;
    let skipped = 0;
    let failed = 0;

    for (const fileInfo of frontendFiles) {
      console.log(colors.info(`\n📦 Processing: ${fileInfo.name}`));

      try {
        // Check if file exists
        await fs.access(fileInfo.path);

        // Check if already migrated
        const existing = await File.findOne({
          where: {
            category: fileInfo.category,
            originalName: fileInfo.name,
          },
        });

        if (existing && existing.s3Url) {
          console.log(colors.warn(`  ⊘ Already in S3: ${existing.s3Url}`));
          skipped++;
          continue;
        }

        // Read file
        const fileBuffer = await fs.readFile(fileInfo.path);
        const stats = await fs.stat(fileInfo.path);

        console.log(colors.info(`  📊 Size: ${(stats.size / 1024).toFixed(2)} KB`));

        // Upload to S3
        const {
          url: s3Url,
          s3Key,
          size,
        } = await S3StorageService.upload(fileBuffer, {
          category: fileInfo.category,
          fileName: fileInfo.name,
          mimeType: 'model/gltf-binary',
        });

        console.log(colors.success(`  ✓ Uploaded to S3: ${s3Url}`));

        // Create or update File record
        if (existing) {
          await existing.update({
            s3Key,
            s3Url,
            migratedAt: new Date(),
            s3Verified: true,
          });
        } else {
          await File.create({
            category: fileInfo.category,
            originalName: fileInfo.name,
            storedName: s3Key.split('/').pop(),
            mimeType: 'model/gltf-binary',
            size: stats.size,
            localPath: path.relative(path.join(__dirname, '../../frontend/public'), fileInfo.path),
            s3Key,
            s3Url,
            migratedAt: new Date(),
            s3Verified: true,
            ownerType: fileInfo.ownerType,
            ownerId: fileInfo.ownerId,
          });
        }

        console.log(colors.success('  ✓ Database record updated'));
        migrated++;
      } catch (error) {
        console.log(colors.error(`  ✗ Failed: ${error.message}`));
        failed++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log(colors.bold(colors.success('  MIGRATION COMPLETE!')));
    console.log('='.repeat(60));
    console.log(colors.info(`  Total: ${frontendFiles.length}`));
    console.log(colors.success(`  Migrated: ${migrated}`));
    console.log(colors.warn(`  Skipped: ${skipped}`));
    if (failed > 0) {
      console.log(colors.error(`  Failed: ${failed}`));
    }
    console.log('='.repeat(60) + '\n');

    process.exit(0);
  } catch (error) {
    console.error(colors.error(`\n❌ Migration failed: ${error.message}`));
    process.exit(1);
  }
}

migrateFrontendFiles();
