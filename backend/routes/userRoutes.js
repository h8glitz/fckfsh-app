const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');

// Поиск пользователей по имени, требует аутентификацию
router.get('/', authMiddleware, userController.searchUsers);

// Маршруты для ежедневной награды
router.post('/claim-reward', authMiddleware, userController.claimReward);
router.get('/reward-status', authMiddleware, userController.checkRewardStatus);

// Маршруты для приветственного модального окна
router.post('/welcome-modal', authMiddleware, userController.updateWelcomeModalStatus);
router.get('/welcome-modal', authMiddleware, userController.getWelcomeModalStatus);

module.exports = router;