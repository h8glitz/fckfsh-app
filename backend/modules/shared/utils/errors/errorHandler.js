/**
 * Centralized error handler
 * Handles all custom errors and provides consistent error responses
 */

const { BrandError } = require('./BrandErrors');

const errorHandler = (err, req, res, next) => {
  // Handle custom Brand errors
  if (err instanceof BrandError) {
    return res.status(err.statusCode).json({
      message: err.message,
      error: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    });
  }

  // Handle Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      message: 'Ошибка валидации данных',
      errors: err.errors.map(e => e.message),
    });
  }

  // Handle Sequelize unique constraint errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({
      message: 'Запись с такими данными уже существует',
      field: err.fields,
    });
  }

  // Handle Sequelize foreign key constraint errors
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({
      message: 'Невозможно выполнить операцию из-за связанных данных',
    });
  }

  // Log unexpected errors
  console.error('Unexpected error:', err);

  // Default error response
  res.status(500).json({
    message: 'Внутренняя ошибка сервера',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
};

module.exports = errorHandler;

