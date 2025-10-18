const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const TradeItem = sequelize.define('TradeItem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  tradeId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userItemId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
  },
});

module.exports = TradeItem; 
