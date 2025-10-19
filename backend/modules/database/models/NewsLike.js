const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const NewsLike = sequelize.define(
  'NewsLike',
  {
    newsId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    userId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: false, // Отключаем автоматическое добавление createdAt и updatedAt
    indexes: [
      {
        // Создаем индекс для более быстрого поиска лайков пользователя
        fields: ['userId'],
      },
    ],
  }
);

module.exports = NewsLike;
