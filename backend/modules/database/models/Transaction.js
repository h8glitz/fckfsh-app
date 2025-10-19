const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM(
      'purchase',
      'sale',
      'reward',
      'transfer',
      'show_reward',
      'referral_bonus',
      'donate_coins_purchase',
      'game_reward'
    ),
    allowNull: false,
  },
  amount: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  itemId: {
    type: DataTypes.INTEGER,
  },
  targetUserId: {
    type: DataTypes.INTEGER,
  },
  brandId: {
    type: DataTypes.INTEGER,
  },
  gameId: {
    type: DataTypes.INTEGER,
  },
  telegramPaymentChargeId: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true,
  },
  invoicePayload: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

module.exports = Transaction;
