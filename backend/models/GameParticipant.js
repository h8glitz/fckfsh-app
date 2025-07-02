const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const GameParticipant = sequelize.define('GameParticipant', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  gameId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  score: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  position: {
    type: DataTypes.INTEGER,
  },
  status: {
    type: DataTypes.ENUM('registered', 'playing', 'completed'),
    defaultValue: 'registered',
  },
  joinedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  }
});

module.exports = GameParticipant; 