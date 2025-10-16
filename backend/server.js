require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const routes = require('./routes');
const { sequelize } = require('./modules/database');
const { jwtHelper, telegramBot, telegramNewsBot } = require('./modules/shared').utils;
const { ensureJwtSecret } = jwtHelper;
const { startBot } = telegramBot;
const { startClient } = telegramNewsBot;
const cron = require('node-cron');
const shopModule = require('./modules/shop');
const shopController = require('./modules/shop/controllers/shopController');
const { updateShop } = shopController;

// Инициализация JWT Secret
ensureJwtSecret();

const app = express();
const PORT = process.env.PORT || 5000;

// Настройка доверия к прокси для правильного получения IP адресов
app.set('trust proxy', true);

// Настройка CORS - разрешаем все origins для отладки
const corsOptions = {
  origin: (origin, callback) => {
    // Разрешаем запросы без origin (Postman, curl, etc)
    if (!origin) return callback(null, true);
    
    // Разрешаем все для отладки
    console.log('[CORS] Request from origin:', origin);
    callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Idempotency-Key'],
  credentials: true,
  optionsSuccessStatus: 200
};

// Middleware
app.use(cors(corsOptions));

// ДИАГНОСТИКА: Логируем ВСЕ входящие запросы ДО парсинга body
app.use((req, res, next) => {
  const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  req.requestId = requestId;
  
  if (req.method === 'POST' && req.path === '/api/brands') {
    console.log('\n🔍 [INCOMING REQUEST]', {
      id: requestId,
      method: req.method,
      path: req.path,
      idempotencyKey: req.headers['idempotency-key'],
      ip: req.ip,
      xff: req.headers['x-forwarded-for'],
      userAgent: req.headers['user-agent'],
      cfRay: req.headers['cf-ray'],
      cfConnectingIp: req.headers['cf-connecting-ip'],
      time: new Date().toISOString()
    });
  }
  next();
});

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

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});

// Запуск сервера
const startServer = async () => {
  try {
    // Синхронизация с базой данных
    await sequelize.authenticate();
    console.log('Подключение к базе данных установлено');
    
    // Создаем HTTP сервер для Socket.IO
    const http = require('http');
    const httpServer = http.createServer(app);
    
    // Инициализация WebSocket для обменов (опционально)
    try {
      const { initializeTradeSocket } = require('./modules/exchange/sockets/tradeSocket');
      initializeTradeSocket(httpServer);
      console.log(`WebSocket сервер инициализирован`);
    } catch (error) {
      console.warn('WebSocket не инициализирован (файл tradeSocket.js не найден). Сервер работает без real-time обновлений.');
    }
    
    // Запуск сервера
    httpServer.listen(PORT, () => {
      console.log(`\n${'='.repeat(60)}`);
      console.log(`🚀 Сервер запущен на порту ${PORT}`);
      console.log(`📋 PID процесса: ${process.pid}`);
      console.log(`⏰ Время запуска: ${new Date().toISOString()}`);
      console.log(`Страница для разработчиков: http://localhost:${PORT}/dev-login`);
      console.log(`${'='.repeat(60)}\n`);
      
      // Запуск телеграм-бота для взаимодействия с пользователями
      // Убедитесь, что TELEGRAM_BOT_TOKEN и TELEGRAM_WEB_APP_URL заданы в вашем .env файле
      startBot();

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