const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const authController = require('../controllers/authController');
const { 
  authMiddleware, 
  uploadMiddleware, 
  validationMiddleware,
  telegramAuthMiddleware 
} = require('../../shared');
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
  max: parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 5, // Configurable via .env, default: 5 attempts
  skipSuccessfulRequests: true, // Don't count successful logins
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// ============================================================
// P0 SECURITY: Auth endpoints with validation (T013)
// ============================================================

/**
 * @swagger
 * /api/auth/telegram-login:
 *   post:
 *     summary: Authenticate user via Telegram
 *     tags: [Authentication]
 *     description: Login using Telegram credentials and receive JWT token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - telegramId
 *             properties:
 *               telegramId:
 *                 type: integer
 *                 description: Telegram user ID
 *                 example: 123456789
 *               username:
 *                 type: string
 *                 description: Telegram username (optional)
 *                 example: "john_doe"
 *               firstName:
 *                 type: string
 *                 description: First name from Telegram
 *                 example: "John"
 *               lastName:
 *                 type: string
 *                 description: Last name from Telegram
 *                 example: "Doe"
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   description: JWT access token
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post(
  '/telegram-login',
  authLimiter,
  telegramAuthMiddleware, // P0 SECURITY: Verify Telegram initData HMAC signature (FR-078)
  validateTelegramLogin,
  handleValidationErrors,
  authController.telegramLogin
);

/**
 * @swagger
 * /api/auth/check-user:
 *   post:
 *     summary: Check if user exists
 *     tags: [Authentication]
 *     description: Check if a user exists by Telegram ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - telegramId
 *             properties:
 *               telegramId:
 *                 type: integer
 *                 description: Telegram user ID to check
 *                 example: 123456789
 *     responses:
 *       200:
 *         description: User existence check result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 exists:
 *                   type: boolean
 *                   description: Whether user exists
 *                   example: true
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.post(
  '/check-user',
  authLimiter,
  validateCheckUser,
  handleValidationErrors,
  authController.checkUserExists
);

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: Logout user
 *     tags: [Authentication]
 *     description: Logout the current user (client should discard JWT token)
 *     responses:
 *       200:
 *         description: Logout successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Logout successful"
 */
router.post('/logout', authController.logout);

// Protected routes (require authentication) with validation

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Authentication]
 *     description: Retrieve the authenticated user's profile information
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/profile', authMiddleware, authController.getProfile);

/**
 * @swagger
 * /api/auth/profile:
 *   put:
 *     summary: Update current user profile
 *     tags: [Authentication]
 *     description: Update the authenticated user's profile (with optional avatar upload)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 description: New username (3-50 characters)
 *                 example: "new_username"
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Avatar image file (JPG, PNG, max 5MB)
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Profile updated"
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.put(
  '/profile',
  authMiddleware,
  uploadMiddleware.single('avatar'),
  validateProfileUpdate,
  handleValidationErrors,
  authController.updateProfile
);

/**
 * @swagger
 * /api/auth/user/{userId}:
 *   get:
 *     summary: Get another user's profile
 *     tags: [Authentication]
 *     description: Retrieve public profile information for any user by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID to retrieve
 *         example: 42
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get(
  '/user/:userId',
  authMiddleware,
  validateUserId,
  handleValidationErrors,
  authController.getUserProfile
);

/**
 * @swagger
 * /api/auth/friends:
 *   get:
 *     summary: Get user's friends list
 *     tags: [Authentication]
 *     description: Retrieve the list of friends for the authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Friends list retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 friends:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/friends', authMiddleware, authController.getFriends);

module.exports = router;
