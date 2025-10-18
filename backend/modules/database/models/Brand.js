const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Brand = sequelize.define('Brand', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  description: {
    type: DataTypes.TEXT,
  },
  logo: {
    type: DataTypes.STRING,
    defaultValue: '/logos/default.png',
  },
  creatorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  membersCount: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: 'Deprecated: используйте COUNT из BrandMembers',
  },
  maxMembers: {
    type: DataTypes.INTEGER,
    defaultValue: 10,
  },
  rating: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  experience: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  coins: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  reputation: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  profitability: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  innovation: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

// S3 File associations (added for S3 storage migration)
Brand.associate = (models) => {
  // Virtual field for S3-stored logo
  // Note: Keep old 'logo' field for backward compatibility during migration
  Brand.hasOne(models.File, {
    foreignKey: 'ownerId',
    as: 'logoFile',
    scope: {
      ownerType: 'brand',
      category: 'logos',
    },
  });
};

// Helper method to get logo URL (S3 or legacy)
// @deprecated Use getLogoS3Key() and generate pre-signed URL separately
Brand.prototype.getLogoUrl = function() {
  // Prefer S3 logo if available
  if (this.logoFile && this.logoFile.s3Url) {
    return this.logoFile.s3Url;
  }
  // Fallback to legacy logo field
  return this.logo || '/logos/default.png';
};

// Get logo S3 key for pre-signed URL generation
Brand.prototype.getLogoS3Key = function() {
  if (this.logoFile && this.logoFile.s3Key) {
    return this.logoFile.s3Key;
  }
  return null;
};

// Get pre-signed logo URL (async)
Brand.prototype.getLogoPresignedUrl = async function(expiresIn = 3600) {
  const S3StorageService = require('../../file-storage/services/S3StorageService');
  const s3Key = this.getLogoS3Key();
  
  if (s3Key) {
    return await S3StorageService.getPresignedUrl(s3Key, expiresIn);
  }
  
  // Fallback to legacy logo
  return this.logo || '/logos/default.png';
};

module.exports = Brand; 
