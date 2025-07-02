const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Маршрут для авторизации через Telegram
router.post('/telegram-login', authController.telegramLogin);

// Маршрут для проверки существования пользователя по Telegram ID
router.get('/check-telegram-user/:telegramId', authController.checkTelegramUser);

// Маршруты, требующие авторизации
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', [authMiddleware, uploadMiddleware.single('avatar')], authController.updateProfile);
router.get('/user/:userId', authMiddleware, authController.getUserProfile);

// Маршруты для работы с друзьями
router.get('/friends', authMiddleware, authController.getFriends);

module.exports = router; 