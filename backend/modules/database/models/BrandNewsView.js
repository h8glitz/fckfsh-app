const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const BrandNewsView = sequelize.define('BrandNewsView', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false,
  },
  newsId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'BrandNews',
      key: 'id',
    },
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  ipAddress: {
    type: DataTypes.STRING(45),
    allowNull: true,
  },
  viewedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'BrandNewsViews',
  timestamps: false,
  indexes: [
    {
      fields: ['newsId', 'userId', 'ipAddress', 'viewedAt'],
    },
  ],
});

module.exports = BrandNewsView;
