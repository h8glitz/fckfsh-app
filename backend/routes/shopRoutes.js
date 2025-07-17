const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const itemController = require('../controllers/itemController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Получение всех товаров в магазине
router.get('/items', shopController.getShopItems);


// Получение статуса магазина (например, время следующего обновления)
router.get('/status', shopController.getShopStatus);

// Новая конечная точка для ручного обновления магазина админами
router.post('/admin/refresh-items', authMiddleware, shopController.adminRefreshShopItems);

// Покупка товара (требует аутентификацию)
router.post('/purchase/item', authMiddleware, shopController.purchaseItem);


// Покупка сапфиров за звезды Телеграм (требует аутентификацию)
router.post('/purchase/sapphires', authMiddleware, shopController.purchaseSapphires);

// Вебхук для обработки успешных платежей Telegram Stars
router.post('/telegram/payment/webhook', shopController.processTelegramPayment);


// Обновление информации о товаре (требует аутентификацию)
router.put('/item/:id', authMiddleware, uploadMiddleware.fields([
  { name: 'image', maxCount: 1 },
  { name: 'model3d', maxCount: 1 }
]), itemController.updateItem);


module.exports = router;