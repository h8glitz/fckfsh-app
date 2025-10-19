const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Referral = sequelize.define(
  'Referral',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    referrerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    referredUserId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
    },
    totalEarnings: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    lastPayoutDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    underscored: false,
    indexes: [
      {
        unique: true,
        fields: ['referrerId', 'referredUserId'],
      },
    ],
  }
);

module.exports = Referral;
