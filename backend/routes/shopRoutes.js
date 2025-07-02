const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Получение всех товаров в магазине
router.get('/items', shopController.getShopItems);

// Получение всех паков в магазине
router.get('/packs', shopController.getShopPacks);

// Покупка товара (требует аутентификацию)
router.post('/purchase/item', authMiddleware, shopController.purchaseItem);

// Покупка пака (требует аутентификацию)
router.post('/purchase/pack', authMiddleware, shopController.purchasePack);

// Покупка сапфиров за звезды Телеграм (требует аутентификацию)
router.post('/purchase/sapphires', authMiddleware, shopController.purchaseSapphires);

// Вебхук для обработки успешных платежей Telegram Stars
router.post('/telegram/payment/webhook', shopController.processTelegramPayment);

// Получение детальной информации о товаре
router.get('/item/:itemId', shopController.getItemDetails);

// Добавление товара в магазин (требует аутентификацию)
router.post('/item', authMiddleware, uploadMiddleware.fields([
  { name: 'image', maxCount: 1 },
  { name: 'model3d', maxCount: 1 }
]), shopController.addItemToShop);

// Обновление информации о товаре (требует аутентификацию)
router.put('/item/:itemId', authMiddleware, uploadMiddleware.fields([
  { name: 'image', maxCount: 1 },
  { name: 'model3d', maxCount: 1 }
]), shopController.updateItem);

// Создание пака (требует аутентификацию)
router.post('/pack', authMiddleware, uploadMiddleware.single('image'), shopController.createPack);

module.exports = router; 