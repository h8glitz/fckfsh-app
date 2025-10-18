const { validationResult } = require('express-validator');

/**
 * Middleware to handle validation errors from express-validator
 * 
 * This middleware should be placed after validation chains in routes.
 * If validation fails, it returns a 400 response with detailed error messages.
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));
    
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
    });
  }
  
  next();
};

module.exports = {
  handleValidationErrors,
};

