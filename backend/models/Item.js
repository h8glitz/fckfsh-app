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
      notEmpty: true
    }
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
    type: DataTypes.ENUM('head', 'face', 'neck', 'chest', 'back', 'arms', 'hands', 'waist', 'legs', 'feet', 'full', 'none'),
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
  }
}, {
  tableName: 'Items',
  timestamps: false
});

module.exports = Item;