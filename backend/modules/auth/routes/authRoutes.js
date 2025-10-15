const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware, uploadMiddleware } = require('../../shared');
const { validateTelegramLogin, validateProfileUpdate, validateCheckUser } = require('../validation/authValidation');

// Public routes
router.post('/telegram-login', validateTelegramLogin, authController.telegramLogin);
router.post('/check-user', validateCheckUser, authController.checkUserExists);
router.post('/logout', authController.logout);

// Protected routes (require authentication)
router.get('/profile', authMiddleware, authController.getProfile);
router.put('/profile', [authMiddleware, uploadMiddleware.single('avatar'), validateProfileUpdate], authController.updateProfile);
router.get('/user/:userId', authMiddleware, authController.getUserProfile);
router.get('/friends', authMiddleware, authController.getFriends);

module.exports = router; 