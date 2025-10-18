const { body, param } = require('express-validator');

// ============================================================
// P0 SECURITY: Shop Validation Schemas (T010)
// ============================================================

/**
 * Validation for item purchase
 */
const validatePurchaseItem = [
  body('itemId')
    .isInt({ min: 1 }).withMessage('Item ID must be a positive integer'),
  
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Quantity must be between 1 and 100'),
];

/**
 * Validation for Stars invoice creation
 */
const validateCreateStarsInvoice = [
  body('packageId')
    .isInt({ min: 1 }).withMessage('Package ID must be a positive integer'),
  
  body('starsAmount')
    .isInt({ min: 1, max: 10000 }).withMessage('Stars amount must be between 1 and 10000'),
  
  body('priceRUB')
    .isInt({ min: 1, max: 100000 }).withMessage('Price must be between 1 and 100000 RUB'),
];

/**
 * Validation for Stars webhook
 */
const validateStarsWebhook = [
  body('update_id')
    .isInt({ min: 1 }).withMessage('Update ID must be a positive integer'),
  
  body('pre_checkout_query')
    .optional()
    .isObject().withMessage('pre_checkout_query must be an object'),
  
  body('message.successful_payment')
    .optional()
    .isObject().withMessage('successful_payment must be an object'),
];

/**
 * Validation for payment status check
 */
const validatePaymentStatus = [
  param('paymentId')
    .notEmpty().withMessage('Payment ID is required')
    .isLength({ min: 1, max: 100 }).withMessage('Payment ID must be 1-100 characters'),
];

module.exports = {
  validatePurchaseItem,
  validateCreateStarsInvoice,
  validateStarsWebhook,
  validatePaymentStatus,
};

