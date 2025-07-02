const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Show = sequelize.define('Show', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  brand: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  requiredLevel: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  totalStages: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 5,
  },
  stageTimeMinutes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 3,
  },
  waitTimeMinutes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  rewardCoins: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  backgroundImage: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  brandIcon: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  maxAttemptsPerStage: {
    type: DataTypes.INTEGER,
    defaultValue: 3,
  },
  cooldownHours: {
    type: DataTypes.INTEGER,
    defaultValue: 24,
  },
}, {
  timestamps: true,
  underscored: false,
});

module.exports = Show;