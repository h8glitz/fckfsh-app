const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const News = sequelize.define('News', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  image: {
    type: DataTypes.STRING,
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  brandId: {
    type: DataTypes.INTEGER,
  },
  publicationDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  category: {
    type: DataTypes.STRING,
  },
  source: {
    type: DataTypes.STRING,
  },
  sourceUrl: {
    type: DataTypes.STRING,
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  likes: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

// S3 File associations (added for S3 storage migration)
News.associate = (models) => {
  // Virtual field for S3-stored image
  // Note: Keep old 'image' field for backward compatibility during migration
  News.hasOne(models.File, {
    foreignKey: 'ownerId',
    as: 'imageFile',
    scope: {
      ownerType: 'news',
      category: 'news',
    },
  });
};

// Helper method to get image URL (S3 or legacy)
// @deprecated Use getImageS3Key() and generate pre-signed URL separately
News.prototype.getImageUrl = function() {
  // Prefer S3 image if available
  if (this.imageFile && this.imageFile.s3Url) {
    return this.imageFile.s3Url;
  }
  // Fallback to legacy image field
  return this.image;
};

// Get image S3 key for pre-signed URL generation
News.prototype.getImageS3Key = function() {
  if (this.imageFile && this.imageFile.s3Key) {
    return this.imageFile.s3Key;
  }
  return null;
};

// Get pre-signed image URL (async)
News.prototype.getImagePresignedUrl = async function(expiresIn = 3600) {
  const S3StorageService = require('../../file-storage/services/S3StorageService');
  const s3Key = this.getImageS3Key();
  
  if (s3Key) {
    return await S3StorageService.getPresignedUrl(s3Key, expiresIn);
  }
  
  // Fallback to legacy image
  return this.image;
};

module.exports = News; 
