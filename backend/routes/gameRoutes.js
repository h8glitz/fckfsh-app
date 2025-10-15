const express = require('express');
const router = express.Router();
const gamesController = require('../controllers/gamesController');
const { authMiddleware } = require('../modules/shared');

// Все маршруты требуют аутентификации
router.use(authMiddleware);

// Получить статусы кулдаунов всех игр
router.get('/cooldowns', gamesController.getGameCooldowns);

// Начать мини-игру
router.post('/start', gamesController.startMiniGame);

// Завершить мини-игру и получить награду
router.post('/finish', gamesController.finishMiniGame);

module.exports = router;