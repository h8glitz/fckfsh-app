const jwt = require('jsonwebtoken');
const { User } = require('../modules/database');
const { getJwtSecret } = require('../utils/jwtHelper');

// Middleware для аутентификации пользователя
const authenticateToken = async (req, res, next) => {
  console.log('--- Auth Middleware ---');
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.log('Auth failed: No token or incorrect format.');
    return res.status(401).json({ message: 'Требуется авторизация: токен отсутствует или имеет неверный формат' });
  }

  const token = authHeader.split(' ')[1];
  console.log('Token received:', token.substring(0, 15) + '...');

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    console.log('Token decoded successfully. User ID:', decoded.id);

    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      console.log(`Auth failed: User with ID ${decoded.id} not found in database.`);
      return res.status(401).json({ message: 'Пользователь не найден' });
    }

    console.log('User found and attached to request:', user.username);
    req.user = user; // Прикрепляем всего пользователя к запросу
    next();

  } catch (error) {
    console.error('Auth failed with error:', error.name, error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Токен истек' });
    }
    
    return res.status(401).json({ message: 'Недействительный токен' });
  }
};

// Middleware для проверки прав администратора
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Требуется авторизация' });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Доступ запрещен: требуются права администратора' });
  }
  
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin
}; 