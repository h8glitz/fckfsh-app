const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const NewsNoApprove = sequelize.define(
  'NewsNoApprove',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
    },
    source: {
      type: DataTypes.STRING,
    },
    sourceUrl: {
      type: DataTypes.STRING,
    },
    category: {
      type: DataTypes.STRING,
    },
    createdBy: {
      type: DataTypes.INTEGER, // ID пользователя или системы, которая добавила новость
    },
    brandId: {
      type: DataTypes.INTEGER,
    },
    status: {
      type: DataTypes.STRING,
      defaultValue: 'pending', // 'pending', 'approved', 'rejected'
    },
    importanceLevel: {
      type: DataTypes.INTEGER, // Уровень важности для сортировки
      defaultValue: 0,
    },
    moderationNote: {
      type: DataTypes.TEXT, // Примечания модератора
    },
    rejectionReason: {
      type: DataTypes.TEXT, // Причина отклонения
    },
    moderatedBy: {
      type: DataTypes.INTEGER, // ID пользователя, который проводил модерацию
    },
    moderatedAt: {
      type: DataTypes.DATE, // Дата модерации
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
      allowNull: false,
    },
  },
  {
    timestamps: true, // Включаем автоматические timestamps
    updatedAt: true, // Включаем поле updatedAt
  }
);

module.exports = NewsNoApprove;
