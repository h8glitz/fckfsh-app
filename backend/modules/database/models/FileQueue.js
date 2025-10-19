const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

/**
 * FileQueue Model - Persistent queue for files when S3 is unavailable
 * Optional for MVP - can use in-memory queue instead
 */

const FileQueue = sequelize.define(
  'FileQueue',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    fileId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'files',
        key: 'id',
      },
      onDelete: 'CASCADE',
      comment: 'Reference to File record (nullable if file not created yet)',
    },
    fileBuffer: {
      type: DataTypes.BLOB('long'),
      allowNull: true,
      comment: 'File data (temporary storage until S3 upload)',
    },
    metadata: {
      type: DataTypes.JSON,
      allowNull: false,
      comment: 'File metadata (category, ownerType, ownerId, etc.)',
    },
    retries: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    maxRetries: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
      allowNull: false,
      validate: {
        min: 1,
        max: 10,
      },
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed'),
      defaultValue: 'pending',
      allowNull: false,
      validate: {
        isIn: {
          args: [['pending', 'processing', 'completed', 'failed']],
          msg: 'Status must be one of: pending, processing, completed, failed',
        },
      },
    },
    enqueuedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    lastAttemptAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      validate: {
        isCompletedOnlyIfStatusComplete(value) {
          if (value && this.status !== 'completed') {
            throw new Error('completedAt can only be set if status is completed');
          }
        },
      },
    },
    error: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        isErrorOnlyIfFailed(value) {
          if (value && this.status !== 'failed') {
            throw new Error('error can only be set if status is failed');
          }
        },
      },
    },
  },
  {
    tableName: 'file_queues',
    timestamps: false,
    indexes: [
      {
        name: 'idx_status',
        fields: ['status'],
      },
      {
        name: 'idx_retry',
        fields: ['retries', 'status'],
      },
      {
        name: 'idx_enqueued',
        fields: ['enqueuedAt'],
      },
    ],
  }
);

// Instance methods
FileQueue.prototype.canRetry = function () {
  return this.retries < this.maxRetries && ['pending', 'failed'].includes(this.status);
};

FileQueue.prototype.incrementRetry = async function () {
  this.retries += 1;
  this.lastAttemptAt = new Date();
  this.status = this.canRetry() ? 'pending' : 'failed';
  await this.save();
};

FileQueue.prototype.markProcessing = async function () {
  this.status = 'processing';
  this.lastAttemptAt = new Date();
  await this.save();
};

FileQueue.prototype.markCompleted = async function () {
  this.status = 'completed';
  this.completedAt = new Date();
  await this.save();
};

FileQueue.prototype.markFailed = async function (error) {
  this.status = 'failed';
  this.error = error.message || String(error);
  this.lastAttemptAt = new Date();
  await this.save();
};

// Class methods
FileQueue.findPending = async function (limit = 10) {
  return await this.findAll({
    where: {
      status: 'pending',
      retries: {
        [sequelize.Sequelize.Op.lt]: sequelize.literal('maxRetries'),
      },
    },
    order: [['enqueuedAt', 'ASC']],
    limit,
  });
};

FileQueue.findFailed = async function () {
  return await this.findAll({
    where: {
      status: 'failed',
      retries: {
        [sequelize.Sequelize.Op.gte]: sequelize.literal('maxRetries'),
      },
    },
    order: [['lastAttemptAt', 'DESC']],
  });
};

FileQueue.getQueueSize = async function () {
  return await this.count({
    where: {
      status: ['pending', 'processing'],
    },
  });
};

module.exports = FileQueue;
