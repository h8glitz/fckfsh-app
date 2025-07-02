const express = require('express');
const router = express.Router();
const gamesController = require('../controllers/gamesController');
const authMiddleware = require('../middlewares/authMiddleware');

// Получение доступных игр
router.get('/', gamesController.getAvailableGames);

// Новый маршрут для запуска мини-игры с проверкой кулдауна
router.post('/start', authMiddleware, gamesController.startMiniGame);

// Завершение мини-игры и получение награды
router.post('/finish', authMiddleware, gamesController.finishMiniGame);

// Запуск игры "Кликер" (требует аутентификацию)
router.post('/clicker/start', authMiddleware, gamesController.startClickerGame);

// Регистрация клика в игре "Кликер" (требует аутентификацию)
router.post('/clicker/:gameId/click', authMiddleware, gamesController.registerClick);

// Завершение игры "Кликер" (требует аутентификацию)
router.post('/clicker/:gameId/finish', authMiddleware, gamesController.finishClickerGame);

// Запуск игры для бренда (требует аутентификацию)
router.post('/brand/start', authMiddleware, gamesController.startBrandGame);

// Выполнение действия в игре для бренда (требует аутентификацию)
router.post('/brand/:gameId/action', authMiddleware, gamesController.performBrandGameAction);

// Получение текущих игр пользователя (требует аутентификацию)
router.get('/user', authMiddleware, gamesController.getUserGames);

// Получение статистики игр пользователя (требует аутентификацию)
router.get('/user/stats', authMiddleware, gamesController.getUserGameStats);

// Проверка статуса кулдаунов для всех мини-игр пользователя
router.get('/cooldowns', authMiddleware, gamesController.getGameCooldowns);

module.exports = router; 