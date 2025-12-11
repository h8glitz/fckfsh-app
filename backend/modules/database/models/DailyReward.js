const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const DailyReward = sequelize.define(
  'DailyReward',
  {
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
      type: DataTypes.STRING,
      allowNull: false,
    },
    days_required: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    glams_reward: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    sapphires_reward: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: false,
    tableName: 'daily_rewards',
  }
);

module.exports = DailyReward;