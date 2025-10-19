const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ShowStage = sequelize.define(
  'ShowStage',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    showId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Shows',
        key: 'id',
      },
    },
    stageNumber: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    hasCaptcha: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    captchaType: {
      type: DataTypes.ENUM('button_color', 'math', 'image_select'),
      defaultValue: 'button_color',
    },
    timeMinutes: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
    },
    waitTimeMinutes: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
    },
  },
  {
    timestamps: true,
    underscored: false,
    indexes: [
      {
        unique: true,
        fields: ['showId', 'stageNumber'],
      },
    ],
  }
);

module.exports = ShowStage;
