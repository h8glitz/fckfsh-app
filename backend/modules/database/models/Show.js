const { DataTypes } = require('sequelize');
const logger = require('../../../config/winston').createModuleLogger({ module: 'database' });
const sequelize = require('../config/db');
const S3StorageService = require('../../file-storage/services/S3StorageService');

const Show = sequelize.define(
  'Show',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    brand: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    requiredLevel: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    totalStages: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 5,
    },
    stageTimeMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 3,
    },
    waitTimeMinutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
    },
    rewardCoins: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    backgroundImage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    backgroundImageFileId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'files',
        key: 'id',
      },
    },
    brandIcon: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    brandIconFileId: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'files',
        key: 'id',
      },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    maxAttemptsPerStage: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
    },
    cooldownHours: {
      type: DataTypes.INTEGER,
      defaultValue: 24,
    },
  },
  {
    timestamps: true,
    underscored: false,
  }
);

/**
 * Instance methods for S3 pre-signed URLs
 */

// Background Image
Show.prototype.getBackgroundImageS3Key = function () {
  return this.backgroundImageFileId ? this.backgroundImageFile?.s3Key : null;
};

Show.prototype.getBackgroundImagePresignedUrl = async function (expiresIn = 604800) {
  const s3Key = this.getBackgroundImageS3Key();
  if (!s3Key) {
    // Fallback to legacy backgroundImage if no S3 key
    return this.backgroundImage;
  }
  try {
    return await S3StorageService.getPresignedUrl(s3Key, expiresIn);
  } catch (error) {
    logger.error('Error generating background image pre-signed URL:', error);
    return this.backgroundImage; // Fallback to legacy URL
  }
};

// Brand Icon
Show.prototype.getBrandIconS3Key = function () {
  return this.brandIconFileId ? this.brandIconFile?.s3Key : null;
};

Show.prototype.getBrandIconPresignedUrl = async function (expiresIn = 604800) {
  const s3Key = this.getBrandIconS3Key();
  if (!s3Key) {
    // Fallback to legacy brandIcon if no S3 key
    return this.brandIcon;
  }
  try {
    return await S3StorageService.getPresignedUrl(s3Key, expiresIn);
  } catch (error) {
    logger.error('Error generating brand icon pre-signed URL:', error);
    return this.brandIcon; // Fallback to legacy URL
  }
};

/**
 * Static method for associations
 */
Show.associate = function (models) {
  // Background Image file association
  Show.belongsTo(models.File, {
    foreignKey: 'backgroundImageFileId',
    as: 'backgroundImageFile',
    constraints: false,
  });

  // Brand Icon file association
  Show.belongsTo(models.File, {
    foreignKey: 'brandIconFileId',
    as: 'brandIconFile',
    constraints: false,
  });
};

module.exports = Show;
