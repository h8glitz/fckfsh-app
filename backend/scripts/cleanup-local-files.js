#!/usr/bin/env node

/**
 * Local File Cleanup Script
 *
 * Deletes local files after 7-day retention period following S3 migration.
 * Features:
 * - 7-day retention enforcement
 * - S3 verification check before deletion
 * - Audit logging
 * - node-cron scheduling support
 */

require('dotenv').config();
const path = require('path');
const fs = require('fs').promises;
const { sequelize, File } = require('../models');
const { Op } = require('sequelize');

const UPLOADS_DIR = path.join(__dirname, '../uploads');
const RETENTION_DAYS = 7;

// Helper functions for colored output
const colors = {
  success: (text) => `\x1b[32m${text}\x1b[0m`,
  error: (text) => `\x1b[31m${text}\x1b[0m`,
  info: (text) => `\x1b[36m${text}\x1b[0m`,
  warn: (text) => `\x1b[33m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

/**
 * Main cleanup function
 */
async function cleanupLocalFiles() {
  console.log('\n' + '='.repeat(60));
  console.log(colors.bold('  LOCAL FILE CLEANUP - 7 DAY RETENTION'));
  console.log('='.repeat(60) + '\n');

  try {
    await sequelize.authenticate();
    console.log(colors.success('✓ Database connection established\n'));

    // Calculate cutoff date (7 days ago)
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - RETENTION_DAYS);

    console.log(colors.info(`📅 Cutoff date: ${cutoffDate.toISOString()}`));
    console.log(colors.info('   (Files migrated before this date will be deleted)\n'));

    // Find files eligible for cleanup
    const filesToCleanup = await File.findAll({
      where: {
        migratedAt: {
          [Op.lt]: cutoffDate,
        },
        s3Verified: true,
        localDeleted: false,
        localPath: {
          [Op.ne]: null,
        },
      },
    });

    if (filesToCleanup.length === 0) {
      console.log(
        colors.success('✅ No files to clean up. All local files are within retention period.\n')
      );
      return {
        deletedCount: 0,
        freedSpace: 0,
      };
    }

    console.log(colors.info(`🗑️  Found ${filesToCleanup.length} files eligible for cleanup\n`));

    let deletedCount = 0;
    let freedSpace = 0;
    let errorCount = 0;

    // Delete each file
    for (const file of filesToCleanup) {
      const localPath = path.join(UPLOADS_DIR, file.localPath.replace(/^\//, ''));

      try {
        // Verify file exists
        const stats = await fs.stat(localPath);
        const fileSize = stats.size;

        // Delete file
        await fs.unlink(localPath);

        // Update database
        await file.update({
          localDeleted: true,
          deletedAt: new Date(),
        });

        deletedCount++;
        freedSpace += fileSize;

        console.log(colors.success(`  ✓ Deleted: ${file.originalName} (${formatBytes(fileSize)})`));
      } catch (error) {
        if (error.code === 'ENOENT') {
          // File already deleted, just update DB
          await file.update({
            localDeleted: true,
            deletedAt: new Date(),
          });
          console.log(colors.warn(`  ⚠️  Already deleted: ${file.originalName}`));
        } else {
          console.error(
            colors.error(`  ❌ Failed to delete ${file.originalName}: ${error.message}`)
          );
          errorCount++;
        }
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log(colors.bold(colors.success('  CLEANUP COMPLETE')));
    console.log('='.repeat(60));
    console.log(colors.info(`  Files deleted: ${deletedCount}`));
    console.log(colors.info(`  Space freed: ${formatBytes(freedSpace)}`));
    if (errorCount > 0) {
      console.log(colors.error(`  Errors: ${errorCount}`));
    }
    console.log('='.repeat(60) + '\n');

    return {
      deletedCount,
      freedSpace,
      errorCount,
    };
  } catch (error) {
    console.error('\n' + colors.error('❌ Cleanup failed with error:'));
    console.error(colors.error(error.stack));
    throw error;
  }
}

/**
 * Format bytes to human-readable string
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Schedule cleanup job with node-cron
 * Usage: Import this function in server.js and call it
 */
function scheduleCleanupJob() {
  const cron = require('node-cron');

  // Run daily at 3:00 AM
  cron.schedule('0 3 * * *', async () => {
    console.log('\n' + colors.info('⏰ Running scheduled cleanup job...'));
    try {
      await cleanupLocalFiles();
    } catch (error) {
      console.error(colors.error('❌ Scheduled cleanup failed:', error));
    }
  });

  console.log(colors.success('✓ Cleanup job scheduled (daily at 3:00 AM)'));
}

// Run cleanup if executed directly
if (require.main === module) {
  cleanupLocalFiles()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = {
  cleanupLocalFiles,
  scheduleCleanupJob,
};
