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

const domain = getDomain();

const config = {
  // Домен приложения
  domain,
  
  // Настройки API и сервера
  api: {
    baseUrl: process.env.API_BASE_URL || (domain ? `https://${domain}` : 'http://localhost'),
    port: parseInt(process.env.PORT, 10) || 5000,
    env: process.env.NODE_ENV || 'development',
  },
  
  // Настройки базы данных
  database: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development',
  },
  
  // Настройки JWT
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '30d',
  },
  
  // Telegram настройки
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    botUsername: process.env.TELEGRAM_BOT_USERNAME,
    appName: process.env.TELEGRAM_APP_NAME,
    apiId: process.env.TELEGRAM_API_ID,
    apiHash: process.env.TELEGRAM_API_HASH,
    webAppUrl: process.env.TELEGRAM_WEB_APP_URL || (domain ? `https://${domain}` : null),
    providerToken: process.env.VITE_TELEGRAM_PROVIDER_TOKEN,
  },
  
  // Настройки загрузки файлов
  uploads: {
    directory: process.env.UPLOAD_DIR || './uploads',
  },
  
  // CORS настройки
  cors: {
    origin: process.env.CORS_ORIGIN ? 
      process.env.CORS_ORIGIN.split(',') : 
      ['http://localhost:5173'].concat(
        domain ? [`https://${domain}`, `https://www.${domain}`] : []
      ),
    credentials: true,
  },
  
  // Логирование
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

module.exports = config; 