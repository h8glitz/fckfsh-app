const ApiError = require('../utils/ApiError');

/**
 * Middleware для централизованной обработки ошибок
 * @param {Error} err - объект ошибки
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция next Express
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Логирование ошибки
  console.error('🚨 ErrorHandler: Обработка ошибки:', {
    message: err.message,
    name: err.name,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id || 'неавторизован'
  });

  // Обработка ошибок Sequelize
  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map(error => error.message).join(', ');
    error = ApiError.badRequest(`Ошибка валидации: ${message}`);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path || 'поле';
    const message = `Значение для ${field} уже существует`;
    error = ApiError.conflict(message);
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    error = ApiError.badRequest('Нарушение связи между данными');
  }

  if (err.name === 'SequelizeDatabaseError') {
    error = ApiError.internal('Ошибка базы данных');
  }

  // Обработка ошибок JWT
  if (err.name === 'JsonWebTokenError') {
    console.log('🚫 ErrorHandler: JWT ошибка - недействительный токен для', req.originalUrl);
    error = ApiError.unauthorized('Недействительный токен');
  }

  if (err.name === 'TokenExpiredError') {
    console.log('⏰ ErrorHandler: JWT ошибка - токен истек для', req.originalUrl);
    error = ApiError.unauthorized('Токен истек');
  }

  // Обработка ошибок валидации Express
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = ApiError.badRequest(`Ошибка валидации: ${message}`);
  }

  // Обработка ошибок Cast (неверный формат ID)
  if (err.name === 'CastError') {
    error = ApiError.badRequest('Неверный формат ID');
  }

  // Обработка ошибок Multer (загрузка файлов)
  if (err.code === 'LIMIT_FILE_SIZE') {
    error = ApiError.badRequest('Файл слишком большой');
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    error = ApiError.badRequest('Неожиданное поле файла');
  }

  // Если это не наша кастомная ошибка ApiError
  if (!(err instanceof ApiError)) {
    error = ApiError.internal('Внутренняя ошибка сервера');
  }

  // Формирование ответа
  const response = {
    success: false,
    message: error.message || 'Внутренняя ошибка сервера'
  };

  // В режиме разработки добавляем stack trace
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.error = err;
  }

  res.status(error.statusCode || 500).json(response);
};

/**
 * Middleware для обработки несуществующих маршрутов
 * @param {Object} req - объект запроса Express
 * @param {Object} res - объект ответа Express
 * @param {Function} next - функция next Express
 */
const notFoundHandler = (req, res, next) => {
  console.log('🔍 ErrorHandler: Маршрут не найден:', req.method, req.originalUrl, 'IP:', req.ip);
  const error = ApiError.notFound(`Маршрут ${req.originalUrl} не найден`);
  next(error);
};

module.exports = {
  errorHandler,
  notFoundHandler
};