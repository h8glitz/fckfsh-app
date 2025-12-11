// WebSocket handler for real-time trade updates
const jwt = require('jsonwebtoken');
const logger = require('../../../config/winston').createModuleLogger({ module: 'exchange-socket' });
const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_key_change_this_in_production';

let io;

// Инициализация WebSocket сервера
const initializeTradeSocket = (httpServer) => {
  const socketIO = require('socket.io');

  // Разрешаем подключения с localhost и production
  const allowedOrigins = [
    'http://localhost:5173',
    'https://localhost:5173',
    'https://asdajfjasdasldal.ru',
    process.env.CORS_ORIGIN,
    process.env.FRONTEND_URL,
  ].filter(Boolean);

  io = socketIO(httpServer, {
    path: '/socket.io/',
    cors: {
      origin: (origin, callback) => {
        // Разрешаем запросы без origin (например, с мобильных приложений)
        if (!origin) return callback(null, true);

        // Проверяем origin в списке разрешенных
        if (
          allowedOrigins.some((allowed) => origin.includes(allowed) || allowed.includes(origin))
        ) {
          callback(null, true);
        } else {
          logger.info('[WebSocket] Blocked origin:', origin);
          callback(null, false);
        }
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    },
    transports: ['websocket', 'polling'],
    allowEIO3: true,
    pingTimeout: 60000,
    pingInterval: 25000,
    upgradeTimeout: 30000,
    maxHttpBufferSize: 1e6,
    perMessageDeflate: false,
  });

  // Middleware для аутентификации
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;

    // Логирование для отладки (можно убрать в production)
    // logger.info('[WebSocket] Connection from:', socket.handshake.address);

    if (!token) {
      logger.error('[WebSocket] No token provided');
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.userId = decoded.id;
      socket.username = decoded.username;
      logger.info(`[WebSocket] ✅ ${socket.username} connected (ID: ${socket.userId})`);
      next();
    } catch (error) {
      logger.error('[WebSocket] ❌ Auth failed:', error.message);
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  // Обработка подключений
  io.on('connection', (socket) => {
    const userId = socket.userId;

    // Присоединяем пользователя к персональной комнате
    socket.join(`user:${userId}`);

    // Отправляем подтверждение подключения
    socket.emit('connected', {
      message: 'Connected to trade updates',
      userId: userId,
    });

    // Обработка отключения
    socket.on('disconnect', () => {
      // logger.info(`[WebSocket] ${socket.username} disconnected`);
    });

    // Обработка ошибок
    socket.on('error', (error) => {
      logger.error(`[WebSocket] Error for user ${userId}:`, error);
    });
  });

  logger.info('[WebSocket] Trade socket server initialized');
  return io;
};

// Отправка уведомления о новом обмене
const notifyNewTrade = (trade) => {
  if (!io) {
    logger.warn('[WebSocket] Socket.IO not initialized');
    return;
  }

  // Преобразуем Sequelize объект в простой JSON
  const tradeData = trade.toJSON ? trade.toJSON() : trade;

  logger.info(`[WebSocket] Notifying new trade #${tradeData.id}:`, {
    initiator: tradeData.initiatorId,
    receiver: tradeData.receiverId,
  });

  // Уведомляем инициатора (отправителя)
  io.to(`user:${tradeData.initiatorId}`).emit('trade:created', {
    trade: tradeData,
    type: 'sent',
  });

  // Уведомляем получателя
  io.to(`user:${tradeData.receiverId}`).emit('trade:new', {
    trade: tradeData,
    type: 'received',
  });
};

// Отправка уведомления об обновлении статуса обмена
const notifyTradeStatusUpdate = (trade) => {
  if (!io) {
    logger.warn('[WebSocket] Socket.IO not initialized');
    return;
  }

  // Преобразуем Sequelize объект в простой JSON
  const tradeData = trade.toJSON ? trade.toJSON() : trade;

  logger.info(`[WebSocket] Notifying trade status update #${tradeData.id}:`, {
    status: tradeData.status,
    initiator: tradeData.initiatorId,
    receiver: tradeData.receiverId,
  });

  // Уведомляем обоих участников
  io.to(`user:${tradeData.initiatorId}`).emit('trade:updated', {
    trade: tradeData,
    status: tradeData.status,
  });

  io.to(`user:${tradeData.receiverId}`).emit('trade:updated', {
    trade: tradeData,
    status: tradeData.status,
  });
};

module.exports = {
  initializeTradeSocket,
  notifyNewTrade,
  notifyTradeStatusUpdate,
};
