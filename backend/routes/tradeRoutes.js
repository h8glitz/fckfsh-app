const express = require('express');
const router = express.Router();
const tradeController = require('../controllers/tradeController');
const { authMiddleware } = require('../modules/shared');

// Получение всех торговых предложений пользователя (требует аутентификацию)
router.get('/', authMiddleware, tradeController.getUserTrades);

// Получение торгового предложения по ID (требует аутентификацию)
router.get('/:id', authMiddleware, tradeController.getTradeById);

// Создание нового торгового предложения (требует аутентификацию)
router.post('/', authMiddleware, tradeController.createTrade);

// Принятие торгового предложения (требует аутентификацию)
router.post('/:id/accept', authMiddleware, tradeController.acceptTrade);

// Отклонение торгового предложения (требует аутентификацию)
router.post('/:id/reject', authMiddleware, tradeController.rejectTrade);

// Отмена торгового предложения (требует аутентификацию)
router.post('/:id/cancel', authMiddleware, tradeController.cancelTrade);

module.exports = router;