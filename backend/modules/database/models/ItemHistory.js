const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ItemHistory = sequelize.define('ItemHistory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  itemId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  action: {
    type: DataTypes.ENUM('acquire', 'equip', 'unequip', 'trade', 'sell', 'buy', 'use', 'delete'),
    allowNull: false,
  },
  details: {
    type: DataTypes.TEXT,
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
  relatedUserId: {
    type: DataTypes.INTEGER, // ID другого пользователя, если действие связано с ним (например, при обмене)
  },
  relatedItemId: {
    type: DataTypes.INTEGER, // ID другого предмета, если действие связано с ним
  },
  transactionId: {
    type: DataTypes.INTEGER, // ID транзакции, если действие связано с ней
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
});

module.exports = ItemHistory; 
