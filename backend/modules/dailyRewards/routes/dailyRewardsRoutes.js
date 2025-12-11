const express = require('express');
const router = express.Router();
const dailyRewardsController = require('../controllers/dailyRewardsController');
const authMiddleware = require('../../shared/middlewares/authMiddleware');

// Все эндпоинты требуют авторизации
router.use(authMiddleware);

// Получить доступные награды
router.get('/rewards', dailyRewardsController.getAvailableRewards);

// Получить текущий стрик пользователя
router.get('/streak', dailyRewardsController.getUserStreak);

// Выбрать награду
router.post('/select-reward', dailyRewardsController.selectReward);

// Выполнить ежедневный check-in
router.post('/check-in', dailyRewardsController.checkIn);

// Использовать прощение
router.post('/use-forgiveness', dailyRewardsController.useForgiveness);

// Забрать награду
router.post('/claim-reward', dailyRewardsController.claimReward);

module.exports = router;