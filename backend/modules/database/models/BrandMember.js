const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const BrandMember = sequelize.define('BrandMember', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  brandId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM(
      'руководитель', 
      'креативный директор', 
      'дизайнер', 
      'менеджер', 
      'admin', 
      'member',
    ),
    defaultValue: 'member',
  },
  joinedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  contribution: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

module.exports = BrandMember; 
