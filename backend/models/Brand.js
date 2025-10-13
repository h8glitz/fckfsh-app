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
    comment: 'Deprecated: используйте COUNT из BrandMembers'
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
  }
});

module.exports = Brand; 