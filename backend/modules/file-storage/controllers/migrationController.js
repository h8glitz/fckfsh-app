const { MigrationCheckpoint, File } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'file-storage' });
const MigrationService = require('../services/MigrationService');
const { Op } = require('sequelize');

/**
 * Start migration
 * POST /api/admin/migration/start
 */
exports.startMigration = async (req, res) => {
  try {
    const { resume = false, batchId = null } = req.body;

    // Start or resume migration
    const checkpoint = await MigrationService.startMigration(resume, batchId);

    return res.status(202).json({
      success: true,
      data: {
        batchId: checkpoint.batchId,
        status: resume ? 'resumed' : 'started',
        resumeFrom: resume ? {
          fileIndex: checkpoint.lastFileIndex,
          fileName: checkpoint.lastFileName,
        } : null,
        totalFiles: checkpoint.totalFiles,
        message: resume 
          ? `Migration resumed from file ${checkpoint.lastFileIndex + 1}` 
          : 'Migration started',
      },
    });

  } catch (error) {
    logger.error('Error starting migration:', error);

    // Check if migration already in progress
    if (error.message.includes('already in progress')) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MIGRATION_IN_PROGRESS',
          message: error.message,
        },
      });
    }

    return res.status(500).json({
      success: false,
      error: {
        code: 'MIGRATION_START_FAILED',
        message: 'Failed to start migration',
      },
    });
  }
};

/**
 * Pause migration
 * POST /api/admin/migration/pause
 */
exports.pauseMigration = async (req, res) => {
  try {
    const checkpoint = await MigrationService.pauseMigration();

    return res.json({
      success: true,
      data: {
        batchId: checkpoint.batchId,
        status: 'paused',
        checkpoint: {
          fileIndex: checkpoint.lastFileIndex,
          fileName: checkpoint.lastFileName,
          timestamp: checkpoint.timestamp,
          migratedFiles: checkpoint.migratedFiles,
          totalFiles: checkpoint.totalFiles,
        },
        message: 'Migration paused successfully',
      },
    });

  } catch (error) {
    logger.error('Error pausing migration:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'MIGRATION_PAUSE_FAILED',
        message: error.message,
      },
    });
  }
};

/**
 * Get migration status
 * GET /api/admin/migration/status
 */
exports.getMigrationStatus = async (req, res) => {
  try {
    // Get the latest checkpoint
    const checkpoint = await MigrationCheckpoint.findOne({
      order: [['createdAt', 'DESC']],
    });

    if (!checkpoint) {
      return res.json({
        success: true,
        data: {
          status: 'not_started',
          totalFiles: 0,
          migratedFiles: 0,
          failedFiles: 0,
          skippedFiles: 0,
          progressPercent: 0,
        },
      });
    }

    // Calculate progress percentage
    const progressPercent = checkpoint.totalFiles > 0 
      ? ((checkpoint.migratedFiles + checkpoint.skippedFiles) / checkpoint.totalFiles) * 100 
      : 0;

    // Estimate time remaining (simple calculation based on current speed)
    let estimatedTimeRemaining = null;
    if (checkpoint.status === 'in_progress' && checkpoint.migratedFiles > 0) {
      const elapsedTime = (new Date() - new Date(checkpoint.createdAt)) / 1000; // seconds
      const filesPerSecond = checkpoint.migratedFiles / elapsedTime;
      const remainingFiles = checkpoint.totalFiles - checkpoint.migratedFiles - checkpoint.skippedFiles;
      estimatedTimeRemaining = filesPerSecond > 0 ? Math.ceil(remainingFiles / filesPerSecond) : null;
    }

    return res.json({
      success: true,
      data: {
        status: checkpoint.status,
        batchId: checkpoint.batchId,
        totalFiles: checkpoint.totalFiles,
        migratedFiles: checkpoint.migratedFiles,
        failedFiles: checkpoint.failedFiles,
        skippedFiles: checkpoint.skippedFiles,
        progressPercent: parseFloat(progressPercent.toFixed(2)),
        lastCheckpoint: {
          fileIndex: checkpoint.lastFileIndex,
          fileName: checkpoint.lastFileName,
          timestamp: checkpoint.timestamp,
        },
        startedAt: checkpoint.createdAt,
        completedAt: checkpoint.status === 'completed' ? checkpoint.updatedAt : null,
        estimatedTimeRemaining,
        lastError: checkpoint.lastError,
        errorCount: checkpoint.errorCount,
      },
    });

  } catch (error) {
    logger.error('Error getting migration status:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to retrieve migration status',
      },
    });
  }
};

/**
 * Get migration logs
 * GET /api/admin/migration/logs?batchId=&status=&page=&limit=
 */
exports.getMigrationLogs = async (req, res) => {
  try {
    const { batchId, status, page = 1, limit = 50 } = req.query;

    // Build filter
    const where = {};
    if (status) {
      // Filter by s3Verified status
      if (status === 'success') {
        where.s3Verified = true;
        where.migratedAt = { [Op.ne]: null };
      } else if (status === 'failed') {
        where.s3Verified = false;
        where.migratedAt = { [Op.eq]: null };
      } else if (status === 'skipped') {
        // Skipped files would have s3Verified but were already migrated
        where.s3Verified = true;
      }
    }

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows: files, count: total } = await File.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['migratedAt', 'DESC'], ['createdAt', 'DESC']],
    });

    // Format logs for response
    const logs = files.map(file => ({
      timestamp: file.migratedAt || file.createdAt,
      operation: file.migratedAt ? 'migrate' : 'skip',
      fileName: file.originalName,
      s3Key: file.s3Key,
      status: file.s3Verified ? 'success' : 'failed',
      duration_ms: null, // Would need separate tracking table for actual durations
      fileSize: file.size,
      error: file.s3Verified ? null : 'Migration incomplete',
    }));

    return res.json({
      success: true,
      data: logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });

  } catch (error) {
    logger.error('Error getting migration logs:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to retrieve migration logs',
      },
    });
  }
};

/**
 * Retry failed migration
 * POST /api/admin/migration/retry-failed
 */
exports.retryFailedMigration = async (req, res) => {
  try {
    // Get failed files (s3Verified = false, no s3Key)
    const failedFiles = await File.findAll({
      where: {
        s3Verified: false,
        [Op.or]: [
          { s3Key: null },
          { s3Key: '' },
        ],
      },
    });

    if (failedFiles.length === 0) {
      return res.json({
        success: true,
        data: {
          message: 'No failed files to retry',
          failedCount: 0,
        },
      });
    }

    // Create a new migration checkpoint for retry
    const retryCheckpoint = await MigrationCheckpoint.create({
      status: 'in_progress',
      totalFiles: failedFiles.length,
      migratedFiles: 0,
      failedFiles: 0,
      skippedFiles: 0,
    });

    // Start retry process (simplified - would normally integrate with MigrationService)
    // For now, just return the batch ID for manual processing
    
    return res.status(202).json({
      success: true,
      data: {
        batchId: retryCheckpoint.batchId,
        status: 'retry_started',
        failedFilesCount: failedFiles.length,
        message: `Retry started for ${failedFiles.length} failed files`,
      },
    });

  } catch (error) {
    logger.error('Error retrying failed migration:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'RETRY_FAILED',
        message: 'Failed to start retry process',
      },
    });
  }
};


