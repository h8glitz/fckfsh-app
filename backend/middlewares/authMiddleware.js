const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { getJwtSecret } = require('../utils/jwtHelper');

module.exports = async (req, res, next) => {
  console.log('--- Auth Middleware start ---');
  const authHeader = req.headers.authorization;

  // Try token first
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.warn('Auth failed: No token or incorrect format.');

    // Fallback: use telegramId from request body
    const telegramId = req.body?.telegramId;
    if (telegramId) {
      const user = await User.findOne({ where: { telegramId } });
      if (user) {
        console.log('Auth fallback: found user by telegramId', telegramId);
        req.user = user;
        return next();
      }
      console.warn('Auth fallback failed: telegramId not found');
    }

    return res.status(401).json({ message: 'Требуется авторизация: токен отсутствует или имеет неверный формат' });
  }

  const token = authHeader.split(' ')[1];
  console.log('Auth token (first 15 chars):', token.substring(0, 15) + '...');

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    console.log('Token decoded, user ID:', decoded.id);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      console.warn(`Auth failed: User with ID ${decoded.id} not found in database.`);
      return res.status(401).json({ message: 'Пользователь не найден' });
    }

    console.log('User found and attached to request:', user.username);
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error.name, error.message);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Токен истек' });
    }
    return res.status(401).json({ message: 'Недействительный токен' });
  }
};