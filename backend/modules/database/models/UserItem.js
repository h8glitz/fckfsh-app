const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const UserItem = sequelize.define('UserItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  itemId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  isEquipped: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  acquiredAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
});

module.exports = UserItem; 
