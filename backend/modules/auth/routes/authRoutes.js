const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware, uploadMiddleware, validationMiddleware } = require('../../shared');
const { handleValidationErrors } = validationMiddleware;
const { 
  validateTelegramLogin, 
  validateProfileUpdate, 
  validateCheckUser,
  validateUserId, 
} = require('../validation/authValidation');

// ============================================================
// P0 SECURITY: Auth-specific rate limiter (T005)
// ============================================================
// Stricter rate limiting for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 login attempts per 15 minutes
  skipSuccessfulRequests: true, // Don't count successful logins
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// ============================================================
// P0 SECURITY: Auth endpoints with validation (T013)
// ============================================================

// Public routes - with stricter rate limiting and validation
router.post('/telegram-login', 
  authLimiter, 
  validateTelegramLogin, 
  handleValidationErrors, 
  authController.telegramLogin,
);

router.post('/check-user', 
  authLimiter, 
  validateCheckUser, 
  handleValidationErrors, 
  authController.checkUserExists,
);

router.post('/logout', authController.logout);

// Protected routes (require authentication) with validation
router.get('/profile', authMiddleware, authController.getProfile);

router.put('/profile', 
  authMiddleware, 
  uploadMiddleware.single('avatar'), 
  validateProfileUpdate, 
  handleValidationErrors, 
  authController.updateProfile,
);

router.get('/user/:userId', 
  authMiddleware, 
  validateUserId, 
  handleValidationErrors, 
  authController.getUserProfile,
);

router.get('/friends', authMiddleware, authController.getFriends);

module.exports = router; 
