const { body, param } = require('express-validator');

// ============================================================
// P0 SECURITY: Shop Validation Schemas (T010)
// ============================================================

/**
 * Validation for item purchase
 */
const validatePurchaseItem = [
  body('itemId').isInt({ min: 1 }).withMessage('Item ID must be a positive integer'),

  body('quantity')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Quantity must be between 1 and 100'),
];

/**
 * Validation for Stars invoice creation
 */
const validateCreateStarsInvoice = [
  body('packageType')
    .isString()
    .matches(/^s[1-9]$/)
    .withMessage('Package type must be s1-s9'),
];

/**
 * Validation for Stars webhook - minimal validation, data comes from Telegram bot
 */
const validateStarsWebhook = [];

/**
 * Validation for payment status check
 */
const validatePaymentStatus = [
  param('paymentId')
    .notEmpty()
    .withMessage('Payment ID is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('Payment ID must be 1-100 characters'),
];

module.exports = {
  validatePurchaseItem,
  validateCreateStarsInvoice,
  validateStarsWebhook,
  validatePaymentStatus,
};
