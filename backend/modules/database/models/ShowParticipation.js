const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ShowParticipation = sequelize.define(
  'ShowParticipation',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    showId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Shows',
        key: 'id',
      },
    },
    currentStage: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'failed', 'abandoned'),
      defaultValue: 'active',
    },
    stageStartTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    stageEndTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    completedStages: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    totalTimeSpent: {
      type: DataTypes.INTEGER, // в секундах
      defaultValue: 0,
    },
    rewardClaimed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    lastActivityTime: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    attemptsCount: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
  },
  {
    timestamps: true,
    underscored: false,
    indexes: [
      {
        unique: false,
        fields: ['userId', 'showId'],
      },
      {
        unique: false,
        fields: ['status'],
      },
    ],
  }
);

module.exports = ShowParticipation;
