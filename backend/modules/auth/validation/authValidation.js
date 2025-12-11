const { body, param } = require('express-validator');

// ============================================================
// P0 SECURITY: Auth Validation Schemas (T008)
// ============================================================

/**
 * Validation for Telegram login
 * 
 * P0 SECURITY: This validator runs AFTER telegramAuthMiddleware
 * which already verified the HMAC signature (FR-078)
 * 
 * Legacy flow (without initData) is validated here for backward compatibility
 */
const validateTelegramLogin = [
  body('telegramId').optional().custom((value, { req }) => {
    // Skip validation if using secure flow (initData present)
    if (req.body.initData) {
      return true; // Validated by telegramAuthMiddleware
    }

    // Legacy flow validation (will be deprecated)
    const telegramData = value && typeof value === 'object' ? value : req.body;
    const id = telegramData.telegramId || value;

    if (!id) {
      throw new Error('Telegram ID is required');
    }

    // Telegram IDs are positive integers
    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      throw new Error('Telegram ID must be a positive integer');
    }

    return true;
  }),

  body('firstName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('First name must not exceed 100 characters'),

  body('lastName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Last name must not exceed 100 characters'),

  body('username')
    .optional()
    .trim()
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters'),
];

/**
 * Validation for profile update
 */
const validateProfileUpdate = [
  body('username')
    .optional()
    .trim()
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, and underscores')
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters'),

  body('firstName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('First name must not exceed 100 characters'),

  body('lastName')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Last name must not exceed 100 characters'),

  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio must not exceed 500 characters'),
];

/**
 * Validation for check user exists
 */
const validateCheckUser = [
  body('telegramId')
    .notEmpty()
    .withMessage('Telegram ID is required')
    .isInt({ min: 1 })
    .withMessage('Telegram ID must be a positive integer'),
];

/**
 * Validation for user ID parameter
 */
const validateUserId = [
  param('userId').isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
];

module.exports = {
  validateTelegramLogin,
  validateProfileUpdate,
  validateCheckUser,
  validateUserId,
};
