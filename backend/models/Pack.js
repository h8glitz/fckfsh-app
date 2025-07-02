const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Pack = sequelize.define('Pack', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  image: {
    type: DataTypes.STRING,
  },
  price: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  originalPrice: {
    type: DataTypes.INTEGER, // Оригинальная цена до скидки
    defaultValue: 0,
  },
  discount: {
    type: DataTypes.INTEGER, // Процент скидки
    defaultValue: 0,
  },
  rarity: {
    type: DataTypes.ENUM('common', 'rare', 'epic', 'legendary'),
    defaultValue: 'common',
  },
  brandId: {
    type: DataTypes.INTEGER,
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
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
  startSalesDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  endSalesDate: {
    type: DataTypes.DATE,
    defaultValue: null,
  }
});

module.exports = Pack; 