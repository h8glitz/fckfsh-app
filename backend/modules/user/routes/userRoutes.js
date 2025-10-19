const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware } = require('../../shared');

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Search users by username
 *     tags: [Users]
 *     description: Search for users by username (partial match)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: query
 *         schema:
 *           type: string
 *         description: Search query (username)
 *         example: "john"
 *     responses:
 *       200:
 *         description: Users found
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/', authMiddleware, userController.searchUsers);

/**
 * @swagger
 * /api/users/claim-reward:
 *   post:
 *     summary: Claim daily reward
 *     tags: [Users]
 *     description: Claim the daily reward for the authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reward claimed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Daily reward claimed"
 *                 reward:
 *                   type: number
 *                   example: 100
 *                 nextReward:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Reward already claimed today
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/claim-reward', authMiddleware, userController.claimReward);

/**
 * @swagger
 * /api/users/reward-status:
 *   get:
 *     summary: Check daily reward status
 *     tags: [Users]
 *     description: Check if the daily reward is available
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reward status retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 available:
 *                   type: boolean
 *                   example: true
 *                 nextReward:
 *                   type: string
 *                   format: date-time
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/reward-status', authMiddleware, userController.checkRewardStatus);

/**
 * @swagger
 * /api/users/welcome-modal:
 *   post:
 *     summary: Update welcome modal status
 *     tags: [Users]
 *     description: Mark the welcome modal as seen/dismissed
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               seen:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Welcome modal status updated
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/welcome-modal', authMiddleware, userController.updateWelcomeModalStatus);

/**
 * @swagger
 * /api/users/welcome-modal:
 *   get:
 *     summary: Get welcome modal status
 *     tags: [Users]
 *     description: Check if the user has seen the welcome modal
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Welcome modal status retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 seen:
 *                   type: boolean
 *                   example: false
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/welcome-modal', authMiddleware, userController.getWelcomeModalStatus);

/**
 * @swagger
 * /api/users/trade-status:
 *   post:
 *     summary: Update trade status preference
 *     tags: [Users]
 *     description: Enable or disable trading for the authenticated user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               enabled:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Trade status updated
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/trade-status', authMiddleware, userController.updateTradeStatus);

/**
 * @swagger
 * /api/users/trade-status:
 *   get:
 *     summary: Get trade status preference
 *     tags: [Users]
 *     description: Check if trading is enabled for the authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trade status retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 enabled:
 *                   type: boolean
 *                   example: true
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/trade-status', authMiddleware, userController.getTradeStatus);

module.exports = router;
