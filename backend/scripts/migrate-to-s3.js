#!/usr/bin/env node

/**
 * S3 Migration Script
 *
 * This script migrates existing local files to S3 object storage.
 * Features:
 * - Populates File table from existing records (User, Brand, News, Item)
 * - Uploads all files to S3 with checkpointing
 * - Real-time progress monitoring
 * - Resumable on interruption
 */

require('dotenv').config();
const path = require('path');
const fs = require('fs').promises;
const { sequelize, User, Brand, News, Item, File, MigrationCheckpoint } = require('../models');
const S3StorageService = require('../services/storage/S3StorageService');
const chalk = require('chalk'); // For colored output (optional, can remove if not installed)

const UPLOADS_DIR = path.join(__dirname, '../uploads');

// Helper functions for colored output (fallback if chalk not installed)
const colors = {
  success: (text) => `\x1b[32m${text}\x1b[0m`,
  error: (text) => `\x1b[31m${text}\x1b[0m`,
  info: (text) => `\x1b[36m${text}\x1b[0m`,
  warn: (text) => `\x1b[33m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

console.log('\n' + '='.repeat(60));
console.log(colors.bold('  S3 MIGRATION SCRIPT'));
console.log('='.repeat(60) + '\n');

/**
 * Step 1: Populate File table from existing records
 */
async function populateFileTable() {
  console.log(colors.info('📋 Step 1: Populating File table from existing records...'));

  let totalCreated = 0;

  try {
    // Migrate User avatars
    const users = await User.findAll({ where: { avatar: { [require('sequelize').Op.ne]: null } } });
    for (const user of users) {
      if (!user.avatar) continue;

      // Remove '/uploads/' or 'uploads/' prefix if present to avoid duplication
      const cleanPath = user.avatar
        .replace(/^\/uploads\//, '')
        .replace(/^uploads\//, '')
        .replace(/^\//, '');
      const localPath = path.join(UPLOADS_DIR, cleanPath);
      let fileSize = 0;
      try {
        const stats = await fs.stat(localPath);
        fileSize = stats.size;
      } catch (err) {
        console.log(colors.warn(`  ⚠️  Avatar file not found: ${localPath}`));
        continue;
      }

      await File.findOrCreate({
        where: { localPath: cleanPath },
        defaults: {
          category: 'avatars',
          originalName: path.basename(cleanPath),
          storedName: path.basename(cleanPath),
          mimeType: getMimeType(cleanPath),
          size: fileSize,
          localPath: cleanPath,
          ownerType: 'user',
          ownerId: user.id,
          uploadedBy: user.id,
        },
      });
      totalCreated++;
    }
    console.log(colors.success(`  ✓ Created ${totalCreated} avatar records`));

    // Migrate Brand logos
    const brands = await Brand.findAll({ where: { logo: { [require('sequelize').Op.ne]: null } } });
    let brandCount = 0;
    for (const brand of brands) {
      if (!brand.logo) continue;

      // Remove '/uploads/' or 'uploads/' prefix if present to avoid duplication
      const cleanPath = brand.logo
        .replace(/^\/uploads\//, '')
        .replace(/^uploads\//, '')
        .replace(/^\//, '');
      const localPath = path.join(UPLOADS_DIR, cleanPath);
      let fileSize = 0;
      try {
        const stats = await fs.stat(localPath);
        fileSize = stats.size;
      } catch (err) {
        console.log(colors.warn(`  ⚠️  Logo file not found: ${localPath}`));
        continue;
      }

      await File.findOrCreate({
        where: { localPath: cleanPath },
        defaults: {
          category: 'logos',
          originalName: path.basename(cleanPath),
          storedName: path.basename(cleanPath),
          mimeType: getMimeType(cleanPath),
          size: fileSize,
          localPath: cleanPath,
          ownerType: 'brand',
          ownerId: brand.id,
          uploadedBy: brand.ownerId || null,
        },
      });
      brandCount++;
    }
    console.log(colors.success(`  ✓ Created ${brandCount} logo records`));
    totalCreated += brandCount;

    // Migrate News images
    const news = await News.findAll({ where: { image: { [require('sequelize').Op.ne]: null } } });
    let newsCount = 0;
    for (const newsItem of news) {
      if (!newsItem.image) continue;

      // Remove '/uploads/' or 'uploads/' prefix if present to avoid duplication
      const cleanPath = newsItem.image
        .replace(/^\/uploads\//, '')
        .replace(/^uploads\//, '')
        .replace(/^\//, '');
      const localPath = path.join(UPLOADS_DIR, cleanPath);
      let fileSize = 0;
      try {
        const stats = await fs.stat(localPath);
        fileSize = stats.size;
      } catch (err) {
        console.log(colors.warn(`  ⚠️  News image not found: ${localPath}`));
        continue;
      }

      await File.findOrCreate({
        where: { localPath: cleanPath },
        defaults: {
          category: 'news',
          originalName: path.basename(cleanPath),
          storedName: path.basename(cleanPath),
          mimeType: getMimeType(cleanPath),
          size: fileSize,
          localPath: cleanPath,
          ownerType: 'news',
          ownerId: newsItem.id,
          uploadedBy: null, // News doesn't track uploader
        },
      });
      newsCount++;
    }
    console.log(colors.success(`  ✓ Created ${newsCount} news image records`));
    totalCreated += newsCount;

    // Migrate Item models and images
    const items = await Item.findAll();
    let itemCount = 0;
    for (const item of items) {
      // Item 3D model
      if (item.model3d) {
        // Remove '/uploads/' or 'uploads/' prefix if present to avoid duplication
        const cleanPath = item.model3d
          .replace(/^\/uploads\//, '')
          .replace(/^uploads\//, '')
          .replace(/^\//, '');
        const localPath = path.join(UPLOADS_DIR, cleanPath);
        let fileSize = 0;
        try {
          const stats = await fs.stat(localPath);
          fileSize = stats.size;
        } catch (err) {
          console.log(colors.warn(`  ⚠️  Item model not found: ${localPath}`));
        }

        if (fileSize > 0) {
          await File.findOrCreate({
            where: { localPath: cleanPath },
            defaults: {
              category: 'item_models',
              originalName: path.basename(cleanPath),
              storedName: path.basename(cleanPath),
              mimeType: 'model/gltf-binary',
              size: fileSize,
              localPath: cleanPath,
              ownerType: 'item',
              ownerId: item.id,
              uploadedBy: null,
            },
          });
          itemCount++;
        }
      }

      // Item preview image
      if (item.image) {
        // Remove '/uploads/' or 'uploads/' prefix if present to avoid duplication
        const cleanPath = item.image
          .replace(/^\/uploads\//, '')
          .replace(/^uploads\//, '')
          .replace(/^\//, '');
        const localPath = path.join(UPLOADS_DIR, cleanPath);
        let fileSize = 0;
        try {
          const stats = await fs.stat(localPath);
          fileSize = stats.size;
        } catch (err) {
          console.log(colors.warn(`  ⚠️  Item image not found: ${localPath}`));
        }

        if (fileSize > 0) {
          await File.findOrCreate({
            where: { localPath: cleanPath },
            defaults: {
              category: 'item_images',
              originalName: path.basename(cleanPath),
              storedName: path.basename(cleanPath),
              mimeType: getMimeType(cleanPath),
              size: fileSize,
              localPath: cleanPath,
              ownerType: 'item',
              ownerId: item.id,
              uploadedBy: null,
            },
          });
          itemCount++;
        }
      }
    }
    console.log(colors.success(`  ✓ Created ${itemCount} item model/image records`));
    totalCreated += itemCount;

    console.log(colors.success(`\n✅ File table populated with ${totalCreated} records\n`));
    return totalCreated;
  } catch (error) {
    console.error(colors.error(`\n❌ Error populating File table: ${error.message}`));
    throw error;
  }
}

/**
 * Step 2: Start S3 migration using MigrationService
 */
async function startS3Migration() {
  console.log(colors.info('🚀 Step 2: Starting S3 migration...\n'));

  try {
    // Get all files that need migration (not yet migrated)
    const filesToMigrate = await File.findAll({
      where: {
        migratedAt: null,
        localPath: { [require('sequelize').Op.ne]: null },
      },
      order: [['uploadedAt', 'ASC']],
    });

    if (filesToMigrate.length === 0) {
      console.log(colors.success('✅ No files to migrate. All files already in S3.\n'));
      return;
    }

    console.log(colors.info(`  Found ${filesToMigrate.length} files to migrate\n`));

    // Create migration checkpoint
    const { v4: uuidv4 } = require('uuid');
    const checkpoint = await MigrationCheckpoint.create({
      batchId: uuidv4(),
      status: 'in_progress',
      totalFiles: filesToMigrate.length,
      migratedFiles: 0,
      failedFiles: 0,
      skippedFiles: 0,
    });

    console.log(colors.info(`  Migration started with batchId: ${checkpoint.batchId}\n`));

    let migratedCount = 0;
    let failedCount = 0;
    const skippedCount = 0;

    // Migrate each file
    for (let i = 0; i < filesToMigrate.length; i++) {
      const file = filesToMigrate[i];
      const localPath = path.join(UPLOADS_DIR, file.localPath.replace(/^\//, ''));

      try {
        // Read file buffer
        const fileBuffer = await fs.readFile(localPath);

        // Upload to S3
        const {
          url: s3Url,
          s3Key,
          size,
        } = await S3StorageService.upload(fileBuffer, {
          category: file.category,
          fileName: file.originalName,
          mimeType: file.mimeType,
        });

        // Update file record
        await file.update({
          s3Key,
          s3Url,
          migratedAt: new Date(),
          s3Verified: true,
        });

        migratedCount++;

        // Update checkpoint every 10 files
        if ((i + 1) % 10 === 0 || i === filesToMigrate.length - 1) {
          await checkpoint.update({
            lastFileIndex: i + 1,
            lastFileName: file.originalName,
            migratedFiles: migratedCount,
            failedFiles: failedCount,
            skippedFiles: skippedCount,
            timestamp: new Date(),
          });

          const progress = (((i + 1) / filesToMigrate.length) * 100).toFixed(1);
          console.log(
            colors.info(`  Progress: ${progress}% (${i + 1}/${filesToMigrate.length} files)`)
          );
        }
      } catch (error) {
        console.error(
          colors.error(`  ❌ Failed to migrate ${file.originalName}: ${error.message}`)
        );
        failedCount++;
        await checkpoint.update({
          failedFiles: failedCount,
          lastError: error.message,
          errorCount: checkpoint.errorCount + 1,
        });
      }
    }

    // Mark migration as complete
    await checkpoint.update({
      status: 'completed',
      migratedFiles: migratedCount,
      failedFiles: failedCount,
      skippedFiles: skippedCount,
    });

    console.log('\n' + colors.success('✅ Migration completed!'));
    console.log(colors.info(`  Total files: ${filesToMigrate.length}`));
    console.log(colors.success(`  Migrated: ${migratedCount}`));
    if (failedCount > 0) {
      console.log(colors.error(`  Failed: ${failedCount}`));
    }
    if (skippedCount > 0) {
      console.log(colors.warn(`  Skipped: ${skippedCount}`));
    }
  } catch (error) {
    console.error(colors.error(`\n❌ Migration failed: ${error.message}`));
    throw error;
  }
}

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
 * Main execution
 */
async function main() {
  try {
    // Connect to database
    await sequelize.authenticate();
    console.log(colors.success('✓ Database connection established\n'));

    // Step 1: Populate File table
    const fileCount = await populateFileTable();

    // Step 2: Start S3 migration
    await startS3Migration();

    console.log('\n' + '='.repeat(60));
    console.log(colors.bold(colors.success('  MIGRATION COMPLETE!')));
    console.log('='.repeat(60) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('\n' + colors.error('❌ Migration failed with error:'));
    console.error(colors.error(error.stack));
    process.exit(1);
  }
}

// Run migration
main();
