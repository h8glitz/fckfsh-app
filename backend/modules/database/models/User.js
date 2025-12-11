const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    telegramId: {
      type: DataTypes.STRING,
      unique: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    avatar: {
      type: DataTypes.STRING,
      defaultValue: '/avatars/default.png',
    },
    coins: {
      type: DataTypes.INTEGER,
      defaultValue: 100,
    },
    donate_coins: {
      type: DataTypes.INTEGER,
      defaultValue: 10,
    },
    level: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    experience: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    language: {
      type: DataTypes.STRING,
      defaultValue: 'ru',
    },
    canReceiveTrades: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false,
    },

    role: {
      type: DataTypes.ENUM('admin', 'moderator', 'editor', 'user'),
      allowNull: false,
      defaultValue: 'user',
    },
    hasSeenWelcomeModal: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    },
    referralCode: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
    },
    referredBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    totalReferralEarnings: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    lastReferralPayoutDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lastClaimed: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lastTyperGame: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lastMatchGame: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    lastGemFeverGame: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    isBanned: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    banReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    bannedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    bannedBy: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    banExpiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    underscored: false,
  }
);

// S3 File associations (added for S3 storage migration)
User.associate = (models) => {
  // Virtual field for S3-stored avatar
  // Note: Keep old 'avatar' field for backward compatibility during migration
  User.hasOne(models.File, {
    foreignKey: 'ownerId',
    as: 'avatarFile',
    scope: {
      ownerType: 'user',
      category: 'avatars',
    },
  });
};

// Helper method to get avatar URL (S3 or legacy)
// @deprecated Use getAvatarS3Key() and generate pre-signed URL separately
User.prototype.getAvatarUrl = function () {
  // Prefer S3 avatar if available
  if (this.avatarFile && this.avatarFile.s3Url) {
    return this.avatarFile.s3Url;
  }
  // Fallback to legacy avatar field
  return this.avatar || '/avatars/default.png';
};

// Get avatar S3 key for pre-signed URL generation
User.prototype.getAvatarS3Key = function () {
  if (this.avatarFile && this.avatarFile.s3Key) {
    return this.avatarFile.s3Key;
  }
  return null;
};

// Get pre-signed avatar URL (async)
User.prototype.getAvatarPresignedUrl = async function (expiresIn = 604800) {
  const S3StorageService = require('../../file-storage/services/S3StorageService');
  const s3Key = this.getAvatarS3Key();

  if (s3Key) {
    return await S3StorageService.getPresignedUrl(s3Key, expiresIn);
  }

  // Fallback to legacy avatar
  return this.avatar || '/avatars/default.png';
};

module.exports = User;
