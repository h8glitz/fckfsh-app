const dotenv = require('dotenv');
const path = require('path');

// Загрузка переменных окружения из файла .env
dotenv.config();

// Извлекаем домен только из переменных окружения
const getDomain = () => {
  // Сначала пытаемся использовать специальную переменную DOMAIN
  if (process.env.DOMAIN) {
    return process.env.DOMAIN;
  }
  // Затем пробуем извлечь из API_BASE_URL
  if (process.env.API_BASE_URL) {
    return process.env.API_BASE_URL.replace(/^https?:\/\//, '');
  }
  // Возвращаем null, если домен не определен
  return null;
};

const dbConfig = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development',
};

module.exports = {
  development: dbConfig,
  test: dbConfig,
  production: dbConfig,
};
