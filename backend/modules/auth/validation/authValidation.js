/**
 * Auth Validation
 * 
 * Input validation middleware for auth endpoints.
 */

/**
 * Validate Telegram login request
 */
function validateTelegramLogin(req, res, next) {
  const telegramData = req.body.telegramId && typeof req.body.telegramId === 'object' 
    ? req.body.telegramId 
    : req.body;
  
  const { telegramId } = telegramData;
  
  if (!telegramId) {
    return res.status(400).json({ 
      message: 'Telegram ID is required',
      field: 'telegramId'
    });
  }
  
  next();
}

/**
 * Validate profile update request
 */
function validateProfileUpdate(req, res, next) {
  const { username } = req.body;
  
  if (username !== undefined) {
    if (typeof username !== 'string') {
      return res.status(400).json({ 
        message: 'Username must be a string',
        field: 'username'
      });
    }
    
    if (username.length < 3 || username.length > 30) {
      return res.status(400).json({ 
        message: 'Username must be between 3 and 30 characters',
        field: 'username'
      });
    }
    
    // Basic username format validation
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.status(400).json({ 
        message: 'Username can only contain letters, numbers, and underscores',
        field: 'username'
      });
    }
  }
  
  next();
}

/**
 * Validate check user exists request
 */
function validateCheckUser(req, res, next) {
  const { telegramId } = req.body;
  
  if (!telegramId) {
    return res.status(400).json({ 
      message: 'Telegram ID is required',
      field: 'telegramId'
    });
  }
  
  next();
}

module.exports = {
  validateTelegramLogin,
  validateProfileUpdate,
  validateCheckUser,
};

