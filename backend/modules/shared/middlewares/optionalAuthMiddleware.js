const jwt = require('jsonwebtoken');
const logger = require('../../../config/winston').createModuleLogger({ module: 'shared' });
const { User } = require('../../database');
const { getJwtSecret } = require('../utils/jwtHelper');

// Middleware для опциональной аутентификации
// Пытается верифицировать токен, если он есть, но не прерывает запрос, если его нет.
module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    
    try {
      const decoded = jwt.verify(token, getJwtSecret());
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] },
      });

      if (user) {
        req.user = user; // Прикрепляем пользователя к запросу, если он найден
      }
    } catch (error) {
      // Игнорируем ошибки (недействительный/истекший токен)
      // Просто не прикрепляем пользователя к запросу
      logger.info('Optional auth: Invalid token, proceeding as guest.');
    }
  }

  next(); // Всегда переходим к следующему middleware/обработчику
}; 

