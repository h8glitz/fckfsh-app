const express = require('express');
const router = express.Router();
const userItemController = require('../controllers/userItemController');
const authMiddleware = require('../middlewares/authMiddleware');

 // Получение инвентаря текущего пользователя (требует аутентификацию)
 router.get('/inventory', authMiddleware, userItemController.getUserInventory);
 // Получение инвентаря указанного пользователя (требует аутентификацию)
 router.get('/inventory/:userId', authMiddleware, userItemController.getUserInventoryByUser);

// Экипировка/снятие предмета (требует аутентификацию)
router.post('/toggle-equip/:userItemId', authMiddleware, userItemController.toggleEquipItem);

// Получение экипированных предметов текущего пользователя (требует аутентификацию)
router.get('/equipped/current', authMiddleware, userItemController.getCurrentUserEquippedItems);

// Получение экипированных предметов пользователя
router.get('/equipped/:userId', userItemController.getUserEquippedItems);

// Выбросить предмет из инвентаря (требует аутентификацию)
router.post('/discard/:userItemId', authMiddleware, userItemController.discardItem);

// Передача предмета другому пользователю (требует аутентификацию)
router.post('/transfer/:userItemId', authMiddleware, userItemController.transferItemToUser);

module.exports = router; 