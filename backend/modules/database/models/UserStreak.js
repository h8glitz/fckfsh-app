const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const UserStreak = sequelize.define(
  'UserStreak',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    selected_reward_id: {
      type: DataTypes.INTEGER,
      references: {
        model: 'daily_rewards',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
    },
    current_streak: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    last_checkin: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    total_checkins: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    forgive_used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether the user has used their one-time forgiveness for missing a day',
    },
    reward_claimed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: 'Whether the user has claimed their selected reward',
    },
    streak_started_at: {
      type: DataTypes.DATE,
      allowNull: true,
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
    tableName: 'user_streaks',
    indexes: [
      {
        unique: true,
        fields: ['user_id'],
      },
    ],
  }
);

module.exports = UserStreak;