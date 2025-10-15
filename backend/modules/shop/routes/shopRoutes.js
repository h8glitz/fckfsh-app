const express = require('express');
const router = express.Router();
const { getShopItems, getShopStatus, forceUpdateShop, createStarsInvoice, handleStarsWebhook, getStarsPackages } = require('../controllers/shopController');
const itemController = require('../../item/controllers/itemController');
const { buyItem } = itemController;
const { authMiddleware, roleMiddleware } = require('../../shared');
const { requireAdmin } = roleMiddleware;

// Существующие маршруты
router.get('/items', getShopItems);
router.get('/status', getShopStatus);
router.post('/purchase/item', authMiddleware, buyItem);
router.post('/admin/refresh-items', authMiddleware, requireAdmin, forceUpdateShop);

// Новые маршруты для Telegram Stars
router.get('/stars/packages', getStarsPackages);
router.post('/stars/create-invoice', authMiddleware, createStarsInvoice);
router.get('/stars/payment-status/:paymentId', authMiddleware, (req, res) => {
    // Заглушка для проверки статуса платежа
    res.json({ success: true, message: 'Payment status checked' });
});
router.post('/stars/webhook', handleStarsWebhook);

module.exports = router;