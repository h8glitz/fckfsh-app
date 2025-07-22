const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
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
      key: 'id'
    }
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
}, {
  timestamps: true,
  underscored: false,
});

module.exports = User;