const { ERROR_MESSAGES } = require('../constants/brandConstants');
const logger = require('../../../config/winston').createModuleLogger({ module: 'shared' });

/**
 * Универсальный обработчик ошибок для контроллеров
 * @param {Function} asyncFn - Асинхронная функция контроллера
 * @returns {Function} Обработанная функция с обработкой ошибок
 */
const asyncHandler = (asyncFn) => {
  return (req, res, next) => {
    Promise.resolve(asyncFn(req, res, next)).catch((error) => {
      logger.error(`Ошибка в контроллере: ${error.message}`, error.stack);
      
      // Определение статуса и сообщения ошибки
      let status = 500;
      let message = ERROR_MESSAGES.SERVER_ERROR;
      
      // Обработка известных ошибок
      switch (error.message) {
        case ERROR_MESSAGES.BRAND_NOT_FOUND:
        case ERROR_MESSAGES.USER_NOT_FOUND:
        case ERROR_MESSAGES.MEMBER_NOT_FOUND:
        case ERROR_MESSAGES.INVITE_NOT_FOUND:
          status = 404;
          message = error.message;
          break;
          
        case ERROR_MESSAGES.BRAND_NAME_EXISTS:
        case ERROR_MESSAGES.MEMBER_ALREADY_EXISTS:
        case ERROR_MESSAGES.INVITE_ALREADY_SENT:
        case ERROR_MESSAGES.INVITE_ALREADY_PROCESSED:
        case ERROR_MESSAGES.REQUEST_ALREADY_SENT:
        case ERROR_MESSAGES.INVITE_EXPIRED:
        case ERROR_MESSAGES.INVALID_STAT_TYPE:
        case ERROR_MESSAGES.INVALID_STAT_AMOUNT:
        case ERROR_MESSAGES.INVALID_ROLE:
        case ERROR_MESSAGES.INVALID_REFERRAL_CODE:
        case ERROR_MESSAGES.LEADER_CANNOT_LEAVE:
        case ERROR_MESSAGES.MEMBER_CANNOT_CHANGE_LEADER_ROLE:
        case ERROR_MESSAGES.MEMBER_CANNOT_REMOVE_CREATOR:
        case ERROR_MESSAGES.NOT_BRAND_MEMBER:
        case ERROR_MESSAGES.NO_BRAND_OWNER:
          status = 400;
          message = error.message;
          break;
          
        case ERROR_MESSAGES.ACCESS_DENIED:
        case ERROR_MESSAGES.BRAND_UPDATE_ACCESS_DENIED:
        case ERROR_MESSAGES.BRAND_DELETE_ACCESS_DENIED:
        case ERROR_MESSAGES.MEMBER_REMOVE_ACCESS_DENIED:
        case ERROR_MESSAGES.MEMBER_ROLE_CHANGE_DENIED:
        case ERROR_MESSAGES.INVITE_ACCESS_DENIED:
        case ERROR_MESSAGES.INVITE_WRONG_USER:
        case ERROR_MESSAGES.STAT_IMPROVEMENT_ACCESS_DENIED:
          status = 403;
          message = error.message;
          break;
          
        default:
          // Если это неизвестная ошибка, оставляем общее сообщение
          if (error.message.includes('Validation error') || error.name === 'SequelizeValidationError') {
            status = 400;
            message = 'Ошибка валидации данных';
          } else if (error.name === 'SequelizeUniqueConstraintError') {
            status = 400;
            message = 'Данные уже существуют';
          }
          break;
      }
      
      res.status(status).json({ message });
    });
  };
};

/**
 * Валидатор для обязательных полей
 * @param {Array} requiredFields - Массив обязательных полей
 * @returns {Function} Middleware функция
 */
const validateRequiredFields = (requiredFields) => {
  return (req, res, next) => {
    const missingFields = requiredFields.filter(field => {
      const value = req.body[field];
      return value === undefined || value === null || (typeof value === 'string' && value.trim() === '');
    });
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Обязательные поля отсутствуют: ${missingFields.join(', ')}`,
      });
    }
    
    next();
  };
};

/**
 * Валидатор для значений из списка
 * @param {string} fieldName - Имя поля
 * @param {Array} allowedValues - Разрешенные значения
 * @returns {Function} Middleware функция
 */
const validateFieldValues = (fieldName, allowedValues) => {
  return (req, res, next) => {
    const value = req.body[fieldName];
    
    if (value && !allowedValues.includes(value)) {
      return res.status(400).json({
        message: `Недопустимое значение для поля ${fieldName}. Разрешенные значения: ${allowedValues.join(', ')}`,
      });
    }
    
    next();
  };
};

/**
 * Валидатор для числовых значений
 * @param {string} fieldName - Имя поля
 * @param {Object} options - Опции валидации (min, max)
 * @returns {Function} Middleware функция
 */
const validateNumericField = (fieldName, options = {}) => {
  return (req, res, next) => {
    const value = req.body[fieldName];
    
    if (value !== undefined) {
      const numValue = Number(value);
      
      if (isNaN(numValue)) {
        return res.status(400).json({
          message: `Поле ${fieldName} должно быть числом`,
        });
      }
      
      if (options.min !== undefined && numValue < options.min) {
        return res.status(400).json({
          message: `Поле ${fieldName} должно быть не менее ${options.min}`,
        });
      }
      
      if (options.max !== undefined && numValue > options.max) {
        return res.status(400).json({
          message: `Поле ${fieldName} должно быть не более ${options.max}`,
        });
      }
      
      // Заменяем значение на число
      req.body[fieldName] = numValue;
    }
    
    next();
  };
};

module.exports = {
  asyncHandler,
  validateRequiredFields,
  validateFieldValues,
  validateNumericField,
};

