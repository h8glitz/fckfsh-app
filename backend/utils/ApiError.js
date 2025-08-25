class ApiError extends Error {
  constructor(statusCode, message, isOperational = true, stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.success = false;
    
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  // Статические методы для создания типичных ошибок
  static badRequest(message = 'Неверный запрос') {
    return new ApiError(400, message);
  }

  static unauthorized(message = 'Не авторизован') {
    return new ApiError(401, message);
  }

  static forbidden(message = 'Доступ запрещен') {
    return new ApiError(403, message);
  }

  static notFound(message = 'Не найдено') {
    return new ApiError(404, message);
  }

  static conflict(message = 'Конфликт данных') {
    return new ApiError(409, message);
  }

  static unprocessableEntity(message = 'Необрабатываемая сущность') {
    return new ApiError(422, message);
  }

  static internal(message = 'Внутренняя ошибка сервера') {
    return new ApiError(500, message);
  }

  static serviceUnavailable(message = 'Сервис недоступен') {
    return new ApiError(503, message);
  }
}

module.exports = ApiError;