const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Game = sequelize.define('Game', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  image: {
    type: DataTypes.STRING,
  },
  type: {
    type: DataTypes.ENUM('match', 'minigame', 'tournament'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('upcoming', 'live', 'completed'),
    defaultValue: 'upcoming',
  },
  startTime: {
    type: DataTypes.DATE,
  },
  endTime: {
    type: DataTypes.DATE,
  },
  reward: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  participantsCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  maxParticipants: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  brandId: {
    type: DataTypes.INTEGER,
  }
});

module.exports = Game; 