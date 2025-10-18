const roleMiddleware = {
  // Проверка роли администратора
  requireAdmin: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Требуется авторизация' });
    }
    
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещён: требуются права администратора' });
    }
    
    next();
  },

  // Проверка роли модератора или выше
  requireModerator: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Требуется авторизация' });
    }
    
    const allowedRoles = ['admin', 'moderator'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Доступ запрещён: требуются права модератора или администратора' });
    }
    
    next();
  },

  // Проверка роли редактора или выше
  requireEditor: (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Требуется авторизация' });
    }
    
    const allowedRoles = ['admin', 'moderator', 'editor'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Доступ запрещён: требуются права редактора, модератора или администратора' });
    }
    
    next();
  },

  // Универсальная проверка роли
  requireRole: (roles) => {
    return (req, res, next) => {
      if (!req.user) {
        return res.status(401).json({ message: 'Требуется авторизация' });
      }
      
      const rolesArray = Array.isArray(roles) ? roles : [roles];
      
      if (!rolesArray.includes(req.user.role)) {
        return res.status(403).json({ 
          message: `Доступ запрещён: требуется одна из ролей: ${rolesArray.join(', ')}`, 
        });
      }
      
      next();
    };
  },
};

module.exports = roleMiddleware;
