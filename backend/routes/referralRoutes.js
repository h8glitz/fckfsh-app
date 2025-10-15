const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referralController');
const { authMiddleware } = require('../modules/shared');

// Все маршруты требуют аутентификации
router.use(authMiddleware);

// Получить или создать реферальный код
router.get('/code', referralController.getReferralCode);

// Получить статистику рефералов
router.get('/stats', referralController.getReferralStats);

// Применить реферальный код
router.post('/apply', referralController.processReferralCode);

// Получить список друзей (рефералов)
router.get('/friends', referralController.getFriends);

module.exports = router;