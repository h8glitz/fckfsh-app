const express = require('express');
const router = express.Router();
const { getShopItems, getShopStatus, forceUpdateShop, createStarsInvoice, handleStarsWebhook, getStarsPackages } = require('../controllers/shopController');
const itemController = require('../../item/controllers/itemController');
const { buyItem } = itemController;
const { authMiddleware, roleMiddleware, validationMiddleware } = require('../../shared');
const { requireAdmin } = roleMiddleware;
const { handleValidationErrors } = validationMiddleware;
const {
  validatePurchaseItem,
  validateCreateStarsInvoice,
  validateStarsWebhook,
  validatePaymentStatus,
} = require('../validation/shopValidation');

// ============================================================
// P0 SECURITY: Shop endpoints with validation (T015)
// ============================================================

// Существующие маршруты
router.get('/items', getShopItems);
router.get('/status', getShopStatus);

router.post('/purchase/item', 
  authMiddleware, 
  validatePurchaseItem, 
  handleValidationErrors, 
  buyItem,
);

router.post('/admin/refresh-items', 
  authMiddleware, 
  requireAdmin, 
  forceUpdateShop,
);

// Новые маршруты для Telegram Stars
router.get('/stars/packages', getStarsPackages);

router.post('/stars/create-invoice', 
  authMiddleware, 
  validateCreateStarsInvoice, 
  handleValidationErrors, 
  createStarsInvoice,
);

router.get('/stars/payment-status/:paymentId', 
  authMiddleware, 
  validatePaymentStatus, 
  handleValidationErrors, 
  (req, res) => {
    // Заглушка для проверки статуса платежа
    res.json({ success: true, message: 'Payment status checked' });
  },
);

router.post('/stars/webhook', 
  validateStarsWebhook, 
  handleValidationErrors, 
  handleStarsWebhook,
);

module.exports = router;
