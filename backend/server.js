require('dotenv').config();

// ============================================================
// DEBUG: Global error handlers to catch crashes
// ============================================================
process.on('uncaughtException', (error) => {
  console.error('❌❌❌ UNCAUGHT EXCEPTION ❌❌❌');
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌❌❌ UNHANDLED REJECTION ❌❌❌');
  console.error('Reason:', reason);
  console.error('Promise:', promise);
});

// ============================================================
// P1 ERROR TRACKING: Initialize Sentry FIRST (T045)
// IMPORTANT: instrument.js MUST be imported before any other imports
// Following official Sentry Node.js documentation
// ============================================================
const Sentry = require('./instrument.js');

console.log('[Server] Loading modules...');

const express = require('express');
console.log('[Server] ✓ Express loaded');
const cors = require('cors');
console.log('[Server] ✓ CORS loaded');
const morgan = require('morgan');
const path = require('path');
const helmet = require('helmet');
console.log('[Server] ✓ Helmet loaded');
const rateLimit = require('express-rate-limit');
console.log('[Server] ✓ Rate limit loaded');
const routes = require('./routes');
console.log('[Server] ✓ Routes loaded');
const { sequelize } = require('./modules/database');
console.log('[Server] ✓ Database loaded');
const { jwtHelper, telegramBot } = require('./modules/shared').utils;
console.log('[Server] ✓ Shared utils loaded');
const { ensureJwtSecret } = jwtHelper;
const { startBot } = telegramBot;
const cron = require('node-cron');
console.log('[Server] ✓ Cron loaded');
const shopModule = require('./modules/shop');
const shopController = require('./modules/shop/controllers/shopController');
const { updateShop } = shopController;
console.log('[Server] ✓ Shop loaded');
const logger = require('./config/winston');
console.log('[Server] ✓ Winston loaded');
const swaggerUi = require('swagger-ui-express');
const { swaggerSpec } = require('./config/swagger');
console.log('[Server] ✓ Swagger loaded');

// Инициализация JWT Secret
console.log('[Server] Initializing JWT secret...');
ensureJwtSecret();
console.log('[Server] ✓ JWT secret initialized');

console.log('[Server] Creating Express app...');
const app = express();
const PORT = process.env.PORT || 5000;
console.log('[Server] ✓ Express app created on port', PORT);

// Настройка доверия к прокси для правильного получения IP адресов
console.log('[Server] Setting trust proxy...');
app.set('trust proxy', true);
console.log('[Server] ✓ Trust proxy set');

// ============================================================
// P0 SECURITY: Helmet.js - Security Headers (T007)
// ============================================================
console.log('[Server] Configuring Helmet middleware...');
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"], // Telegram Web App requires inline scripts
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https://s3.cloud.ru'], // S3 pre-signed URLs
        connectSrc: ["'self'", 'https://api.telegram.org'],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false, // Telegram Web App iframe compatibility
  })
);
console.log('[Server] ✓ Helmet middleware configured');

// ============================================================
// P0 SECURITY: Rate Limiting (T004)
// ============================================================
console.log('[Server] Configuring rate limiting...');
// Global API rate limiter - configurable via environment variables
const rateLimitWindowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000; // Default: 15 minutes
const rateLimitMaxRequests = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100; // Default: 100 requests

const apiLimiter = rateLimit({
  windowMs: rateLimitWindowMs,
  max: rateLimitMaxRequests,
  standardHeaders: true, // Return rate limit info in RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  message: 'Too many requests from this IP, please try again later.',
  skip: (req) => {
    // Bypass rate limiting for health check
    return req.path === '/health';
  },
});
console.log(`[Server] ✓ Rate limiter configured: ${rateLimitMaxRequests} requests per ${rateLimitWindowMs / 60000} minutes`);

// Настройка CORS - разрешаем все origins для отладки
console.log('[Server] Configuring CORS...');
const corsOptions = {
  origin: (origin, callback) => {
    // Разрешаем запросы без origin (Postman, curl, etc)
    if (!origin) return callback(null, true);

    // Разрешаем все для отладки
    logger.debug('[CORS] Request from origin', { origin });
    callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Idempotency-Key'],
  credentials: true,
  optionsSuccessStatus: 200,
};

// Middleware
console.log('[Server] Applying CORS middleware...');
app.use(cors(corsOptions));
console.log('[Server] ✓ CORS middleware applied');

// ДИАГНОСТИКА: Логируем ВСЕ входящие запросы ДО парсинга body
console.log('[Server] Adding request logging middleware...');
app.use((req, res, next) => {
  const requestId = `req-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  req.requestId = requestId;

  if (req.method === 'POST' && req.path === '/api/brands') {
    logger.http('Brand creation request', {
      requestId,
      method: req.method,
      path: req.path,
      idempotencyKey: req.headers['idempotency-key'],
      ip: req.ip,
      xff: req.headers['x-forwarded-for'],
      userAgent: req.headers['user-agent'],
      cfRay: req.headers['cf-ray'],
      cfConnectingIp: req.headers['cf-connecting-ip'],
      time: new Date().toISOString(),
    });
  }
  next();
});
console.log('[Server] ✓ Request logging middleware added');

console.log('[Server] Adding body parsers...');
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
console.log('[Server] ✓ Body parsers added');

console.log('[Server] Adding morgan...');
app.use(morgan('dev'));
console.log('[Server] ✓ Morgan added');

// ============================================================
// P1 ERROR TRACKING: Sentry Request Handler (T045)
// In Sentry v8, request/tracing handlers are automatically integrated via Express integration
// No need for manual middleware setup
// ============================================================
console.log('[Server] ✓ Sentry request tracing (automatic via Express integration)');

// Статические файлы
console.log('[Server] Adding static file handlers...');
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/public', express.static(path.join(__dirname, 'public')));
console.log('[Server] ✓ Static file handlers added');

// Health check endpoint (bypass rate limiting)
console.log('[Server] Adding health check endpoint...');
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});
console.log('[Server] ✓ Health check endpoint added');

// Маршрут для страницы входа в режиме разработки
console.log('[Server] Adding dev-login route...');
app.get('/dev-login', (req, res) => {
  res.sendFile(path.join(__dirname, 'public/login-dev.html'));
});
console.log('[Server] ✓ Dev-login route added');

// ============================================================
// P1 API DOCUMENTATION: Swagger UI (T060)
// ============================================================
console.log('[Server] Adding Swagger UI...');
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'FCKFSH API Documentation',
    swaggerOptions: {
      persistAuthorization: true,
    },
  })
);
logger.info('Swagger UI available at /api-docs');
console.log('[Server] ✓ Swagger UI added at /api-docs');

// Маршруты API - Apply global rate limiting
console.log('[Server] Adding API routes with rate limiting...');
app.use('/api', apiLimiter, routes);
console.log('[Server] ✓ API routes added');

// ============================================================
// P1 ERROR TRACKING: Sentry Error Handler (T045)
// Must be placed AFTER routes, BEFORE custom error handlers
// In Sentry v8, use setupExpressErrorHandler instead of Handlers.errorHandler()
// ============================================================
console.log('[Server] Adding Sentry error handler...');
if (process.env.SENTRY_DSN) {
  try {
    Sentry.setupExpressErrorHandler(app);
    console.log('[Server] ✓ Sentry error handler added');
  } catch (error) {
    console.error('[Server] ❌ Error setting up Sentry error handler:', error.message);
    // Don't crash - continue without Sentry error handler
  }
} else {
  console.log('[Server] ⚠️  Sentry error handler skipped (DSN not configured)');
}

// Обработка ошибок
console.log('[Server] Adding custom error handler...');
app.use((err, req, res, next) => {
  logger.error('Server error', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});
console.log('[Server] ✓ Custom error handler added');

// Запуск сервера
console.log('[Server] ✅ All middleware configured successfully!');
console.log('[Server] Defining startServer function...');
const startServer = async () => {
  console.log('[Server] startServer() called - beginning async startup...');
  try {
    console.log('[Server] Authenticating database connection...');
    // Синхронизация с базой данных
    await sequelize.authenticate();
    logger.info('Database connection established');
    console.log('[Server] ✓ Database authenticated');

    // Создаем HTTP сервер для Socket.IO
    const http = require('http');
    const httpServer = http.createServer(app);

    // Инициализация WebSocket для обменов (опционально)
    try {
      const { initializeTradeSocket } = require('./modules/exchange/sockets/tradeSocket');
      initializeTradeSocket(httpServer);
      logger.info('WebSocket server initialized');
    } catch (error) {
      logger.warn('WebSocket not initialized - server running without real-time updates', {
        error: error.message,
      });
    }

    // Запуск сервера
    httpServer.listen(PORT, () => {
      logger.info('='.repeat(60));
      logger.info('Server started', {
        port: PORT,
        pid: process.pid,
        startTime: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development',
        devUrl: `http://localhost:${PORT}/dev-login`,
      });
      logger.info('='.repeat(60));

      // Запуск телеграм-бота для взаимодействия с пользователями
      // Убедитесь, что TELEGRAM_BOT_TOKEN и TELEGRAM_WEB_APP_URL заданы в вашем .env файле
      startBot();

      // Telegram news parser удален - будет отдельный сервис

      // Запуск задачи обновления магазина каждые 3 дня
      cron.schedule('0 0 */3 * *', () => {
        logger.info('Starting scheduled shop update...');
        updateShop();
      });
    });
  } catch (error) {
    console.error('[Server] ❌ Fatal error in startServer():', error.message);
    console.error('[Server] Stack trace:', error.stack);
    logger.error('Fatal error starting server', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

console.log('[Server] Calling startServer()...');
startServer().catch((err) => {
  console.error('[Server] ❌ Unhandled error in startServer():', err);
  process.exit(1);
});
