const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Item = sequelize.define('Item', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      len: [1, 255],
      notEmpty: true,
    },
  },
  description: {
    type: DataTypes.TEXT,
  },
  image: {
    type: DataTypes.STRING,
  },
  model3d: {
    type: DataTypes.STRING,
  },
  type: {
    type: DataTypes.ENUM('clothing', 'accessory', 'consumable', 'avatar'),
    allowNull: false,
  },
  slot: {
    type: DataTypes.ENUM(
      'head',
      'face',
      'neck',
      'chest',
      'back',
      'arms',
      'hands',
      'waist',
      'legs',
      'feet',
      'full',
      'none'
    ),
    defaultValue: 'none',
  },
  rarity: {
    type: DataTypes.ENUM('common', 'rare', 'epic', 'legendary', 'mythic'),
    defaultValue: 'common',
  },
  price: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  // Поле brandId удалено
  shopPriceType: {
    type: DataTypes.ENUM('coins', 'donate_coins'),
    defaultValue: 'coins',
  },
  lastShopUpdate: {
    type: DataTypes.DATE,
    defaultValue: null,
  },
  isAvailableInShop: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  isLimited: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  totalAvailable: {
    type: DataTypes.INTEGER,
    defaultValue: null,
  },
  remainingStock: {
    type: DataTypes.INTEGER,
    defaultValue: null,
  },
  stats: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  releaseDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

// S3 File associations (added for S3 storage migration)
Item.associate = (models) => {
  // Virtual field for S3-stored 3D model
  // Note: Keep old 'model3d' field for backward compatibility during migration
  Item.hasOne(models.File, {
    foreignKey: 'ownerId',
    as: 'modelFile',
    scope: {
      ownerType: 'item',
      category: 'item_models',
    },
  });

  // Virtual field for S3-stored preview image
  // Note: Keep old 'image' field for backward compatibility during migration
  Item.hasOne(models.File, {
    foreignKey: 'ownerId',
    as: 'imageFile',
    scope: {
      ownerType: 'item',
      category: 'item_images',
    },
  });
};

// Helper method to get model URL (S3 or legacy)
// @deprecated Use getModelS3Key() and generate pre-signed URL separately
Item.prototype.getModelUrl = function () {
  // Prefer S3 model if available
  if (this.modelFile && this.modelFile.s3Url) {
    return this.modelFile.s3Url;
  }
  // Fallback to legacy model3d field
  return this.model3d;
};

// Helper method to get image URL (S3 or legacy)
// @deprecated Use getImageS3Key() and generate pre-signed URL separately
Item.prototype.getImageUrl = function () {
  // Prefer S3 image if available
  if (this.imageFile && this.imageFile.s3Url) {
    return this.imageFile.s3Url;
  }
  // Fallback to legacy image field
  return this.image;
};

// Get model S3 key for pre-signed URL generation
Item.prototype.getModelS3Key = function () {
  if (this.modelFile && this.modelFile.s3Key) {
    return this.modelFile.s3Key;
  }
  return null;
};

// Get image S3 key for pre-signed URL generation
Item.prototype.getImageS3Key = function () {
  if (this.imageFile && this.imageFile.s3Key) {
    return this.imageFile.s3Key;
  }
  return null;
};

// Get pre-signed model URL (async)
Item.prototype.getModelPresignedUrl = async function (expiresIn = 604800) {
  // Default 7 days (604800 seconds) to avoid frequent expiration
  const S3StorageService = require('../../file-storage/services/S3StorageService');
  const s3Key = this.getModelS3Key();

  if (s3Key) {
    return await S3StorageService.getPresignedUrl(s3Key, expiresIn);
  }

  // No S3 file available - return null instead of legacy path
  // Legacy paths (/uploads/...) are no longer served
  return null;
};

// Get pre-signed image URL (async)
Item.prototype.getImagePresignedUrl = async function (expiresIn = 604800) {
  // Default 7 days (604800 seconds) to avoid frequent expiration
  const S3StorageService = require('../../file-storage/services/S3StorageService');
  const s3Key = this.getImageS3Key();

  if (s3Key) {
    return await S3StorageService.getPresignedUrl(s3Key, expiresIn);
  }

  // No S3 file available - return null instead of legacy path
  // Legacy paths (/uploads/...) are no longer served
  return null;
};

module.exports = Item;
