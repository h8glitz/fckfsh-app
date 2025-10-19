const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

/**
 * File Model - Stores metadata for all uploaded files
 * Supports polymorphic relationships (User, Brand, News, Item)
 */

const File = sequelize.define(
  'File',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    category: {
      type: DataTypes.ENUM(
        'avatars',
        'logos',
        'news',
        'item_models',
        'item_images',
        'scenes',
        'show_backgrounds',
        'show_brand_icons',
        'show_ui_icons'
      ),
      allowNull: false,
      validate: {
        isIn: {
          args: [
            [
              'avatars',
              'logos',
              'news',
              'item_models',
              'item_images',
              'scenes',
              'show_backgrounds',
              'show_brand_icons',
              'show_ui_icons',
            ],
          ],
          msg: 'Category must be one of: avatars, logos, news, item_models, item_images, scenes, show_backgrounds, show_brand_icons, show_ui_icons',
        },
      },
    },
    originalName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    storedName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
      },
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        isValidMimeType(value) {
          const validTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
            'image/svg+xml',
            'model/gltf-binary',
          ];
          if (!validTypes.includes(value)) {
            throw new Error(`MIME type must be one of: ${validTypes.join(', ')}`);
          }
        },
      },
    },
    size: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: {
          args: 1,
          msg: 'File size must be greater than 0',
        },
        max: {
          args: 52428800, // 50MB
          msg: 'File size must not exceed 50MB (52428800 bytes)',
        },
      },
    },

    // Storage locations
    localPath: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'Relative path in backend/uploads/ (deprecated after migration)',
    },
    s3Key: {
      type: DataTypes.STRING(500),
      allowNull: true,
      comment: 'S3 object key (e.g., avatars/file.jpg)',
    },
    s3Url: {
      type: DataTypes.STRING(1000),
      allowNull: true,
      validate: {
        isUrl: {
          msg: 'S3 URL must be a valid URL',
        },
      },
      comment: 'Full S3 URL for direct access',
    },

    // Migration tracking
    migratedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'When file was migrated to S3',
    },
    s3Verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
      validate: {
        isVerifiedOnlyIfMigrated(value) {
          if (value === true && !this.migratedAt) {
            throw new Error('s3Verified can only be true if migratedAt is set');
          }
        },
      },
      comment: 'Checksum verified in S3',
    },
    localDeleted: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
      validate: {
        isDeletedOnlyIfVerified(value) {
          if (value === true && !this.s3Verified) {
            throw new Error('localDeleted can only be true if s3Verified is true');
          }
        },
      },
      comment: 'Local copy deleted after verification',
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: 'When local copy was deleted',
    },

    // Polymorphic ownership
    ownerType: {
      type: DataTypes.ENUM('user', 'brand', 'news', 'item', 'show'),
      allowNull: false,
      comment: 'Type of entity owning this file',
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: 'ID of the owning entity',
    },

    // Audit
    uploadedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id',
      },
      comment: 'User ID who uploaded the file',
    },
    uploadedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'files',
    timestamps: true,
    createdAt: 'uploadedAt',
    updatedAt: 'updatedAt',
    indexes: [
      {
        name: 'idx_category',
        fields: ['category'],
      },
      {
        name: 'idx_owner',
        fields: ['ownerType', 'ownerId'],
      },
      {
        name: 'idx_migration',
        fields: ['migratedAt', 'localDeleted'],
      },
      {
        name: 'idx_stored_name',
        unique: true,
        fields: ['storedName'],
      },
    ],
  }
);

// Instance methods
File.prototype.getPublicUrl = function () {
  return this.s3Url || this.localPath;
};

File.prototype.isMigrated = function () {
  return this.migratedAt !== null && this.s3Verified === true;
};

File.prototype.canDeleteLocal = function () {
  if (!this.isMigrated()) return false;
  if (this.localDeleted) return false;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  return this.migratedAt < sevenDaysAgo;
};

// Class methods
File.findByOwner = async function (ownerType, ownerId, category = null) {
  const where = { ownerType, ownerId };
  if (category) where.category = category;

  return await this.findAll({ where, order: [['uploadedAt', 'DESC']] });
};

File.findPendingMigration = async function () {
  return await this.findAll({
    where: {
      migratedAt: null,
      s3Key: null,
    },
    order: [['uploadedAt', 'ASC']],
  });
};

File.findPendingCleanup = async function () {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  return await this.findAll({
    where: {
      migratedAt: { [sequelize.Sequelize.Op.lt]: sevenDaysAgo },
      s3Verified: true,
      localDeleted: false,
    },
  });
};

module.exports = File;
