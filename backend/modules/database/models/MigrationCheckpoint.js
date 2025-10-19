const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

/**
 * MigrationCheckpoint Model - Tracks migration progress for resumability
 */

const MigrationCheckpoint = sequelize.define(
  'MigrationCheckpoint',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    batchId: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      comment: 'Unique identifier for migration batch',
    },
    lastFileIndex: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
      },
      comment: 'Index of last successfully migrated file',
    },
    lastFileName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'Filename for human reference',
    },
    timestamp: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      comment: 'When checkpoint was saved',
    },
    status: {
      type: DataTypes.ENUM('in_progress', 'completed', 'failed', 'paused'),
      defaultValue: 'in_progress',
      allowNull: false,
      validate: {
        isIn: {
          args: [['in_progress', 'completed', 'failed', 'paused']],
          msg: 'Status must be one of: in_progress, completed, failed, paused',
        },
      },
    },

    // Statistics
    totalFiles: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    migratedFiles: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
        isValidCount(value) {
          if (value > this.totalFiles) {
            throw new Error('migratedFiles cannot exceed totalFiles');
          }
        },
      },
    },
    failedFiles: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
    skippedFiles: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
      },
    },

    // Error tracking
    lastError: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Last error message encountered',
    },
    errorCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      allowNull: false,
      validate: {
        min: 0,
      },
    },
  },
  {
    tableName: 'migration_checkpoints',
    timestamps: true,
    createdAt: 'timestamp',
    updatedAt: false, // No updatedAt for checkpoints
    indexes: [
      {
        name: 'idx_batch_id',
        unique: true,
        fields: ['batchId'],
      },
      {
        name: 'idx_status',
        fields: ['status'],
      },
    ],
  }
);

// Instance methods
MigrationCheckpoint.prototype.getProgressPercent = function () {
  if (this.totalFiles === 0) return 0;
  return parseFloat(((this.migratedFiles / this.totalFiles) * 100).toFixed(2));
};

MigrationCheckpoint.prototype.isComplete = function () {
  return (
    this.status === 'completed' ||
    this.migratedFiles + this.failedFiles + this.skippedFiles >= this.totalFiles
  );
};

MigrationCheckpoint.prototype.canResume = function () {
  return ['in_progress', 'paused', 'failed'].includes(this.status) && !this.isComplete();
};

MigrationCheckpoint.prototype.markComplete = async function () {
  this.status = 'completed';
  this.timestamp = new Date();
  await this.save();
};

MigrationCheckpoint.prototype.markFailed = async function (error) {
  this.status = 'failed';
  this.lastError = error.message || String(error);
  this.errorCount += 1;
  this.timestamp = new Date();
  await this.save();
};

MigrationCheckpoint.prototype.markPaused = async function () {
  this.status = 'paused';
  this.timestamp = new Date();
  await this.save();
};

MigrationCheckpoint.prototype.updateProgress = async function (fileIndex, fileName) {
  this.lastFileIndex = fileIndex;
  this.lastFileName = fileName;
  this.migratedFiles += 1;
  this.timestamp = new Date();
  await this.save();
};

// Class methods
MigrationCheckpoint.findByBatchId = async function (batchId) {
  return await this.findOne({ where: { batchId } });
};

MigrationCheckpoint.findLatest = async function () {
  return await this.findOne({
    order: [['timestamp', 'DESC']],
    limit: 1,
  });
};

MigrationCheckpoint.findInProgress = async function () {
  return await this.findAll({
    where: {
      status: 'in_progress',
    },
    order: [['timestamp', 'DESC']],
  });
};

module.exports = MigrationCheckpoint;
