const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Маршрут для авторизации через Telegram
router.post('/telegram-login', (req, res, next) => {
  console.log('🌐 AuthRoutes: Получен запрос на авторизацию через Telegram');
  console.log('📤 AuthRoutes: IP адрес:', req.ip);
  console.log('📤 AuthRoutes: User-Agent:', req.get('User-Agent'));
  next();
}, authController.telegramLogin);

// Маршрут для проверки существования пользователя по Telegram ID
router.get('/check-telegram-user/:telegramId', (req, res, next) => {
  console.log('🌐 AuthRoutes: Проверка пользователя Telegram ID:', req.params.telegramId);
  next();
}, authController.checkTelegramUser);

// Маршруты, требующие авторизации
router.get('/profile', (req, res, next) => {
  console.log('🌐 AuthRoutes: Запрос профиля пользователя');
  next();
}, authMiddleware, authController.getProfile);
router.put('/profile', (req, res, next) => {
  console.log('🌐 AuthRoutes: Обновление профиля пользователя');
  next();
}, [authMiddleware, uploadMiddleware.single('avatar')], authController.updateProfile);
router.get('/user/:userId', (req, res, next) => {
  console.log('🌐 AuthRoutes: Запрос профиля пользователя ID:', req.params.userId);
  next();
}, authMiddleware, authController.getUserProfile);

// Маршруты для приветственного модального окна
router.get('/welcome-modal-status', authMiddleware, userController.getWelcomeModalStatus);
router.put('/welcome-modal-status', authMiddleware, userController.updateWelcomeModalStatus);


module.exports = router;