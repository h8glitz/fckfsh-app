const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const NewsView = sequelize.define(
  'NewsView',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    newsId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: true, // Null для неавторизованных пользователей
    },
    ipAddress: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    viewedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: true,
    indexes: [
      // Индекс для быстрого поиска по комбинации newsId, userId и ipAddress
      {
        unique: false,
        fields: ['newsId', 'userId', 'ipAddress'],
      },
    ],
  }
);

module.exports = NewsView;
