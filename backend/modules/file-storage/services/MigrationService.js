const fs = require('fs');
const logger = require('../../../config/winston').createModuleLogger({ module: 'file-storage' });
const path = require('path');
const crypto = require('crypto');
const s3StorageService = require('./S3StorageService');
const { File, MigrationCheckpoint } = require('../../database');

/**
 * Migration Service with Checkpointing
 * Handles migration of existing local files to S3 with resumability
 */

class MigrationService {
  constructor() {
    this.uploadsDir = path.join(__dirname, '../../uploads');
    this.checkpointInterval = 10; // Save checkpoint every 10 files
    this.checkpointTimeInterval = 5 * 60 * 1000; // Or every 5 minutes
    this.lastCheckpointTime = Date.now();
  }

  /**
   * Start or resume migration
   * @param {boolean} resume - Resume from last checkpoint
   * @param {string} batchId - Batch ID to resume (optional)
   * @returns {Promise<Object>} - Migration result
   */
  async startMigration(resume = false, batchId = null) {
    try {
      let checkpoint;

      if (resume && batchId) {
        // Resume specific batch
        checkpoint = await MigrationCheckpoint.findByBatchId(batchId);
        if (!checkpoint || !checkpoint.canResume()) {
          throw new Error(`Cannot resume batch ${batchId}. Status: ${checkpoint?.status || 'not found'}`);
        }
      } else if (resume) {
        // Resume latest in-progress checkpoint
        checkpoint = await MigrationCheckpoint.findLatest();
        if (checkpoint && !checkpoint.canResume()) {
          checkpoint = null; // Start fresh if can't resume
        }
      }

      if (checkpoint) {
        logger.info(`[Migration] Resuming from checkpoint: ${checkpoint.batchId}`);
        return await this.resumeMigration(checkpoint);
      } else {
        logger.info('[Migration] Starting new migration');
        return await this.startNewMigration();
      }
    } catch (error) {
      logger.error('[Migration] Start failed:', error);
      throw error;
    }
  }

  /**
   * Start new migration
   * @returns {Promise<Object>} - Migration result
   */
  async startNewMigration() {
    const batchId = `batch-${new Date().toISOString().split('T')[0]}-${Date.now()}`;
    
    // Scan local files
    const localFiles = await this.scanLocalFiles();
    
    // Create checkpoint
    const checkpoint = await MigrationCheckpoint.create({
      batchId,
      status: 'in_progress',
      totalFiles: localFiles.length,
      migratedFiles: 0,
      failedFiles: 0,
      skippedFiles: 0,
      lastFileIndex: -1,
    });

    logger.info(`[Migration] Created batch ${batchId} with ${localFiles.length} files`);

    // Start migration
    await this.migrateFiles(localFiles, checkpoint);

    return {
      batchId,
      status: 'started',
      message: 'Migration started. Monitor progress at /api/admin/migration/status',
      totalFiles: localFiles.length,
    };
  }

  /**
   * Resume migration from checkpoint
   * @param {MigrationCheckpoint} checkpoint - Checkpoint to resume from
   * @returns {Promise<Object>} - Migration result
   */
  async resumeMigration(checkpoint) {
    const localFiles = await this.scanLocalFiles();
    
    // Update checkpoint
    checkpoint.status = 'in_progress';
    checkpoint.totalFiles = localFiles.length;
    await checkpoint.save();

    const resumeFrom = {
      fileIndex: checkpoint.lastFileIndex,
      fileName: checkpoint.lastFileName,
      migratedFiles: checkpoint.migratedFiles,
    };

    logger.info(`[Migration] Resuming from file index ${resumeFrom.fileIndex}`);

    // Resume migration from last index
    await this.migrateFiles(localFiles, checkpoint, resumeFrom.fileIndex + 1);

    return {
      batchId: checkpoint.batchId,
      status: 'resumed',
      message: `Migration resumed from file index ${resumeFrom.fileIndex}`,
      totalFiles: localFiles.length,
      resumeFrom,
    };
  }

  /**
   * Pause migration
   * @returns {Promise<Object>} - Pause result
   */
  async pauseMigration() {
    const checkpoint = await MigrationCheckpoint.findInProgress();
    
    if (!checkpoint || checkpoint.length === 0) {
      throw new Error('No migration is currently running');
    }

    const activeCheckpoint = checkpoint[0];
    await activeCheckpoint.markPaused();

    return {
      batchId: activeCheckpoint.batchId,
      status: 'paused',
      message: `Migration paused at file index ${activeCheckpoint.lastFileIndex}`,
      checkpoint: {
        fileIndex: activeCheckpoint.lastFileIndex,
        fileName: activeCheckpoint.lastFileName,
        timestamp: activeCheckpoint.timestamp,
      },
    };
  }

  /**
   * Get migration status
   * @returns {Promise<Object>} - Migration status
   */
  async getMigrationStatus() {
    const checkpoint = await MigrationCheckpoint.findLatest();

    if (!checkpoint) {
      return {
        status: 'not_started',
        totalFiles: 0,
        migratedFiles: 0,
        failedFiles: 0,
        skippedFiles: 0,
        progressPercent: 0,
      };
    }

    const progressPercent = checkpoint.getProgressPercent();
    const estimatedTimeRemaining = this.estimateTimeRemaining(checkpoint);

    return {
      status: checkpoint.status,
      batchId: checkpoint.batchId,
      totalFiles: checkpoint.totalFiles,
      migratedFiles: checkpoint.migratedFiles,
      failedFiles: checkpoint.failedFiles,
      skippedFiles: checkpoint.skippedFiles,
      progressPercent,
      lastCheckpoint: {
        fileIndex: checkpoint.lastFileIndex,
        fileName: checkpoint.lastFileName,
        timestamp: checkpoint.timestamp,
      },
      startedAt: checkpoint.createdAt || checkpoint.timestamp,
      completedAt: checkpoint.status === 'completed' ? checkpoint.timestamp : null,
      estimatedTimeRemaining,
      lastError: checkpoint.lastError,
      errorCount: checkpoint.errorCount,
    };
  }

  /**
   * Retry failed files
   * @param {string} batchId - Batch ID to retry (optional)
   * @returns {Promise<Object>} - Retry result
   */
  async retryFailedMigration(batchId = null) {
    // Find failed files
    const failedFiles = await File.findAll({
      where: {
        migratedAt: null,
        s3Key: null,
      },
    });

    if (failedFiles.length === 0) {
      throw new Error('No failed files found for retry');
    }

    const retryBatchId = `${batchId || 'batch'}-retry-${Date.now()}`;
    
    // Create new checkpoint for retry
    const checkpoint = await MigrationCheckpoint.create({
      batchId: retryBatchId,
      status: 'in_progress',
      totalFiles: failedFiles.length,
      migratedFiles: 0,
      failedFiles: 0,
    });

    // TODO: Implement retry logic
    // For now, just return info
    return {
      batchId: retryBatchId,
      failedCount: failedFiles.length,
      message: `Retrying ${failedFiles.length} failed files`,
    };
  }

  /**
   * Scan local files from uploads directory
   * @returns {Promise<Array>} - List of file paths
   */
  async scanLocalFiles() {
    const files = [];
    const categories = ['avatars', 'logos', 'news', 'items'];

    for (const category of categories) {
      const categoryDir = path.join(this.uploadsDir, category);
      
      if (fs.existsSync(categoryDir)) {
        const categoryFiles = await this.scanDirectory(categoryDir, category);
        files.push(...categoryFiles);
      }
    }

    return files;
  }

  /**
   * Scan directory recursively
   * @param {string} dir - Directory path
   * @param {string} category - File category
   * @returns {Promise<Array>} - List of file objects
   */
  async scanDirectory(dir, category) {
    const files = [];
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        const subFiles = await this.scanDirectory(fullPath, category);
        files.push(...subFiles);
      } else if (entry.isFile()) {
        const stats = fs.statSync(fullPath);
        files.push({
          path: fullPath,
          relativePath: path.relative(this.uploadsDir, fullPath),
          name: entry.name,
          category,
          size: stats.size,
        });
      }
    }

    return files;
  }

  /**
   * Migrate files to S3
   * @param {Array} files - List of files to migrate
   * @param {MigrationCheckpoint} checkpoint - Migration checkpoint
   * @param {number} startIndex - Index to start from
   */
  async migrateFiles(files, checkpoint, startIndex = 0) {
    this.lastCheckpointTime = Date.now();

    for (let i = startIndex; i < files.length; i++) {
      const file = files[i];

      try {
        // Check if already migrated
        const existingFile = await File.findOne({
          where: { localPath: file.relativePath },
        });

        if (existingFile && existingFile.isMigrated()) {
          logger.info(`[Migration] Skipping already migrated file: ${file.name}`);
          checkpoint.skippedFiles += 1;
          await this.saveCheckpointIfNeeded(checkpoint, i, file.name);
          continue;
        }

        // Read file buffer
        const buffer = fs.readFileSync(file.path);

        // Determine MIME type
        const mimeType = this.getMimeType(file.name);

        // Upload to S3
        const result = await s3StorageService.upload(buffer, {
          category: this.normalizeCategory(file.category),
          fileName: file.name,
          mimeType,
        });

        // Verify checksum
        const verified = await s3StorageService.verifyChecksum(result.s3Key, buffer);

        // Create or update File record
        if (existingFile) {
          existingFile.s3Key = result.s3Key;
          existingFile.s3Url = result.url;
          existingFile.migratedAt = new Date();
          existingFile.s3Verified = verified;
          await existingFile.save();
        } else {
          await File.create({
            category: this.normalizeCategory(file.category),
            originalName: file.name,
            storedName: path.basename(result.s3Key),
            mimeType,
            size: file.size,
            localPath: file.relativePath,
            s3Key: result.s3Key,
            s3Url: result.url,
            migratedAt: new Date(),
            s3Verified: verified,
            ownerType: 'user', // TODO: Determine actual owner
            ownerId: 1, // TODO: Determine actual owner ID
          });
        }

        logger.info(`[Migration] Migrated: ${file.name} → ${result.s3Key}`);
        checkpoint.migratedFiles += 1;

        // Save checkpoint if needed
        await this.saveCheckpointIfNeeded(checkpoint, i, file.name);

      } catch (error) {
        logger.error(`[Migration] Failed to migrate ${file.name}:`, error.message);
        checkpoint.failedFiles += 1;
        checkpoint.lastError = error.message;
        checkpoint.errorCount += 1;
        await checkpoint.save();
      }
    }

    // Mark as complete
    await checkpoint.markComplete();
    logger.info(`[Migration] Batch ${checkpoint.batchId} completed`);
  }

  /**
   * Save checkpoint if interval reached
   * @param {MigrationCheckpoint} checkpoint - Checkpoint to save
   * @param {number} fileIndex - Current file index
   * @param {string} fileName - Current file name
   */
  async saveCheckpointIfNeeded(checkpoint, fileIndex, fileName) {
    const shouldSaveByCount = (fileIndex + 1) % this.checkpointInterval === 0;
    const shouldSaveByTime = Date.now() - this.lastCheckpointTime >= this.checkpointTimeInterval;

    if (shouldSaveByCount || shouldSaveByTime) {
      await checkpoint.updateProgress(fileIndex, fileName);
      this.lastCheckpointTime = Date.now();
      logger.info(`[Migration] Checkpoint saved at file ${fileIndex + 1}/${checkpoint.totalFiles}`);
    }
  }

  /**
   * Normalize category name for File model
   * @param {string} category - Raw category from directory
   * @returns {string} - Normalized category
   */
  normalizeCategory(category) {
    const mapping = {
      'avatars': 'avatars',
      'logos': 'logos',
      'news': 'news',
      'items': 'item_models', // Assume items are models by default
    };
    return mapping[category] || category;
  }

  /**
   * Get MIME type from file extension
   * @param {string} filename - File name
   * @returns {string} - MIME type
   */
  getMimeType(filename) {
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
   * Estimate time remaining for migration
   * @param {MigrationCheckpoint} checkpoint - Current checkpoint
   * @returns {number|null} - Estimated seconds remaining
   */
  estimateTimeRemaining(checkpoint) {
    if (checkpoint.status !== 'in_progress' || checkpoint.migratedFiles === 0) {
      return null;
    }

    const elapsed = Date.now() - new Date(checkpoint.timestamp).getTime();
    const rate = checkpoint.migratedFiles / (elapsed / 1000); // files per second
    const remaining = checkpoint.totalFiles - checkpoint.migratedFiles;

    return remaining > 0 ? Math.ceil(remaining / rate) : 0;
  }
}

module.exports = new MigrationService();


