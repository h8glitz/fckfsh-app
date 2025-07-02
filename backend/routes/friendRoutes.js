const express = require('express');
const router = express.Router();
const friendController = require('../controllers/friendController');
const authMiddleware = require('../middlewares/authMiddleware');

// Все маршруты требуют аутентификации
router.use(authMiddleware);

// Получить реферальную ссылку пользователя
router.get('/referral-link', friendController.getReferralLink);

// Обработать переход по реферальной ссылке
router.post('/process-referral', friendController.processReferral);

// Получить список друзей
router.get('/list', friendController.getFriends);

// Получить статистику рефералов
router.get('/referral-stats', friendController.getReferralStats);

module.exports = router;