const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware } = require('../modules/shared');

// Поиск пользователей по имени, требует аутентификацию
router.get('/', authMiddleware, userController.searchUsers);

// Маршруты для ежедневной награды
router.post('/claim-reward', authMiddleware, userController.claimReward);
router.get('/reward-status', authMiddleware, userController.checkRewardStatus);

// Маршруты для приветственного модального окна
router.post('/welcome-modal', authMiddleware, userController.updateWelcomeModalStatus);
router.get('/welcome-modal', authMiddleware, userController.getWelcomeModalStatus);

// Маршруты для статуса трейдов
router.post('/trade-status', authMiddleware, userController.updateTradeStatus);
router.get('/trade-status', authMiddleware, userController.getTradeStatus);

module.exports = router;