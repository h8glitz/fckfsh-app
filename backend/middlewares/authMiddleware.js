const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { getJwtSecret } = require('../utils/jwtHelper');

module.exports = async (req, res, next) => {
  console.log('🔐 AuthMiddleware: Проверка авторизации для', req.method, req.originalUrl);
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('❌ AuthMiddleware: Токен отсутствует или имеет неверный формат');
    return res.status(401).json({ message: 'Требуется авторизация: токен отсутствует или имеет неверный формат' });
  }

  const token = authHeader.split(' ')[1];
  console.log('🔑 AuthMiddleware: Получен токен:', token.substring(0, 20) + '...');

  try {
    const decoded = jwt.verify(token, getJwtSecret());

    console.log('✅ AuthMiddleware: Токен успешно декодирован, ID пользователя:', decoded.id);
    
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      console.log('❌ AuthMiddleware: Пользователь не найден в БД, ID:', decoded.id);
      return res.status(401).json({ message: 'Пользователь не найден' });
    }

    console.log('👤 AuthMiddleware: Пользователь найден:', user.username, '(ID:', user.id, ')');
    req.user = user; // Прикрепляем всего пользователя к запросу
    next();

  } catch (error) {
    console.error('❌ AuthMiddleware: Ошибка авторизации:', error.name, error.message);
    
    if (error.name === 'TokenExpiredError') {
      console.log('⏰ AuthMiddleware: Токен истек');
      return res.status(401).json({ message: 'Токен истек' });
    }
    
    console.log('🚫 AuthMiddleware: Недействительный токен');
    return res.status(401).json({ message: 'Недействительный токен' });
  }
};