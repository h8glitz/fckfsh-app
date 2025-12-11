const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const BrandSubscription = sequelize.define(
  'BrandSubscription',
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
    brandId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Brands',
        key: 'id',
      },
    },
  },
  {
    tableName: 'brand_subscriptions',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'brandId'],
      },
    ],
  }
);

module.exports = BrandSubscription;
