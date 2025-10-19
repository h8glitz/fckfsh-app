const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db');

class Shop extends Model {}

Shop.init(
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    itemId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Items',
        key: 'id',
      },
    },
    priceType: {
      type: DataTypes.ENUM('coins', 'donate_coins'),
      allowNull: false,
    },
    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    addedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    lastUpdated: {
      type: DataTypes.DATE,
    },
    sortOrder: {
      type: DataTypes.INTEGER,
    },
  },
  {
    sequelize,
    modelName: 'Shop',
    tableName: 'Shop', // Изменено с 'shops' на 'Shop'
    timestamps: true,
  }
);

module.exports = Shop;
