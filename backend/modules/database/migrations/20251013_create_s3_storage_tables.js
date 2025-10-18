'use strict';

/**
 * Migration: Create S3 Storage Tables
 * Creates tables for S3 file storage, migration tracking, and queue management
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create files table
    await queryInterface.createTable('files', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      category: {
        type: Sequelize.ENUM('avatars', 'logos', 'news', 'item_models', 'item_images'),
        allowNull: false,
      },
      originalName: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      storedName: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      mimeType: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      size: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      localPath: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      s3Key: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      s3Url: {
        type: Sequelize.STRING(1000),
        allowNull: true,
      },
      migratedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      s3Verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      localDeleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      deletedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      ownerType: {
        type: Sequelize.ENUM('user', 'brand', 'news', 'item'),
        allowNull: false,
      },
      ownerId: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      uploadedBy: {
        type: Sequelize.INTEGER,
        allowNull: true,
        // Foreign key reference to Users table
        // Note: References handled at application level for cross-database compatibility
      },
      uploadedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    // Add indexes for files table
    await queryInterface.addIndex('files', ['category'], {
      name: 'idx_category',
    });

    await queryInterface.addIndex('files', ['ownerType', 'ownerId'], {
      name: 'idx_owner',
    });

    await queryInterface.addIndex('files', ['migratedAt', 'localDeleted'], {
      name: 'idx_migration',
    });

    await queryInterface.addIndex('files', ['storedName'], {
      name: 'idx_stored_name',
      unique: true,
    });

    // Create migration_checkpoints table
    await queryInterface.createTable('migration_checkpoints', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      batchId: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },
      lastFileIndex: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      lastFileName: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      timestamp: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      status: {
        type: Sequelize.ENUM('in_progress', 'completed', 'failed', 'paused'),
        defaultValue: 'in_progress',
        allowNull: false,
      },
      totalFiles: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      migratedFiles: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      failedFiles: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      skippedFiles: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      lastError: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      errorCount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
    });

    // Add indexes for migration_checkpoints table
    await queryInterface.addIndex('migration_checkpoints', ['batchId'], {
      name: 'idx_batch_id',
      unique: true,
    });

    await queryInterface.addIndex('migration_checkpoints', ['status'], {
      name: 'idx_status',
    });

    // Create file_queues table (optional, for future scale)
    await queryInterface.createTable('file_queues', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      fileId: {
        type: Sequelize.UUID,
        allowNull: true,
        // Foreign key reference to Files table
        // Note: References handled at application level for cross-database compatibility
      },
      fileBuffer: {
        type: Sequelize.BLOB('long'),
        allowNull: true,
      },
      metadata: {
        type: Sequelize.JSON,
        allowNull: false,
      },
      retries: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false,
      },
      maxRetries: {
        type: Sequelize.INTEGER,
        defaultValue: 3,
        allowNull: false,
      },
      status: {
        type: Sequelize.ENUM('pending', 'processing', 'completed', 'failed'),
        defaultValue: 'pending',
        allowNull: false,
      },
      enqueuedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      lastAttemptAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      completedAt: {
        type: Sequelize.DATE,
        allowNull: true,
      },
      error: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
    });

    // Add indexes for file_queues table
    await queryInterface.addIndex('file_queues', ['status'], {
      name: 'idx_queue_status',
    });

    await queryInterface.addIndex('file_queues', ['retries', 'status'], {
      name: 'idx_retry',
    });

    await queryInterface.addIndex('file_queues', ['enqueuedAt'], {
      name: 'idx_enqueued',
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Drop tables in reverse order (respecting foreign keys)
    await queryInterface.dropTable('file_queues');
    await queryInterface.dropTable('migration_checkpoints');
    await queryInterface.dropTable('files');
  },
};

