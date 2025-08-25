require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const routes = require('./routes');
const sequelize = require('./config/db');
const { ensureJwtSecret } = require('./utils/jwtHelper');
const { startBot } = require('./utils/telegramBot');
const { startClient } = require('./utils/telegramNewsBot');
const cron = require('node-cron');
const { updateShop } = require('./controllers/shopController');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

// Инициализация JWT Secret
ensureJwtSecret();

const app = express();
const PORT = process.env.PORT || 5000;

// Настройка доверия к прокси для правильного получения IP адресов
app.set('trust proxy', true);

// Настройка CORS
const corsOptions = {
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(morgan('dev'));

// Статические файлы
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/public', express.static(path.join(__dirname, 'public')));

// Маршрут для страницы входа в режиме разработки
app.get('/dev-login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/login-dev.html'));
});

// Маршруты API
app.use('/api', routes);

// Обработка несуществующих маршрутов
app.use(notFoundHandler);

// Централизованная обработка ошибок
app.use(errorHandler);

// Запуск сервера
const startServer = async () => {
  try {
    // Синхронизация с базой данных
    await sequelize.authenticate();
    console.log('Подключение к базе данных установлено');
    
    // Запуск сервера
    app.listen(PORT, () => {
      console.log(`Сервер запущен на порту ${PORT}`);
      console.log(`Страница для разработчиков: http://localhost:${PORT}/dev-login`);
      
      // Запуск телеграм-бота для взаимодействия с пользователями
      // Убедитесь, что TELEGRAM_BOT_TOKEN и TELEGRAM_WEB_APP_URL заданы в вашем .env файле
      try {
        startBot();
      } catch (botError) {
        console.error('Ошибка при запуске Telegram бота:', botError);
        console.log('Бот будет перезапущен автоматически при следующей попытке.');
      }

      // Запуск телеграм-клиента для парсинга новостей
      if (process.env.TELEGRAM_API_ID && process.env.TELEGRAM_API_HASH) {
        console.log(`Запускается парсер новостей...`);
        try {
          startClient().then(result => {
            if (result && result.session) {
              console.log('Telegram клиент для парсинга новостей успешно запущен.');
              if (!process.env.TELEGRAM_SESSION_STRING) {
                console.log('Рекомендуется сохранить строку сессии в .env файл:');
                console.log(`TELEGRAM_SESSION_STRING=${result.session}`);
              }
            } else {
              console.log('Telegram клиент для парсинга новостей не удалось запустить.');
            }
          }).catch(error => {
            console.error('Ошибка при запуске Telegram клиента для парсинга:', error);
          });
        } catch (botError) {
          console.error('Критическая ошибка при инициализации парсера новостей:', botError);
        }
      } else {
        console.log('TELEGRAM_API_ID или TELEGRAM_API_HASH не указаны. Парсер новостей не запущен.');
      }

      // Запуск задачи обновления магазина каждые 3 дня
      cron.schedule('0 0 */3 * *', () => {
        console.log('Запуск планового обновления магазина...');
        updateShop();
      });

    });
  } catch (error) {
    console.error('Ошибка при запуске сервера:', error);
    process.exit(1);
  }
};

startServer();