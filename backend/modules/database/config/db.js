const { Sequelize } = require('sequelize');
const logger = require('../../../config/winston').createModuleLogger({ module: 'database' });
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME || 'fckfsh',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || '9044',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },
);

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Соединение с базой данных установлено успешно.');
  } catch (error) {
    logger.error('Невозможно подключиться к базе данных:', error);
  }
};

testConnection();

module.exports = sequelize; 
