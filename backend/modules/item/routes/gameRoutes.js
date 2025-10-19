const express = require('express');
const router = express.Router();
const gamesController = require('../controllers/gamesController');
const { authMiddleware } = require('../../shared');

// Все маршруты требуют аутентификации
router.use(authMiddleware);

/**
 * @swagger
 * /api/games/cooldowns:
 *   get:
 *     summary: Get game cooldown statuses
 *     tags: [Games]
 *     description: Retrieve cooldown status for all mini-games (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Cooldown statuses for all games
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 match:
 *                   type: object
 *                   properties:
 *                     available:
 *                       type: boolean
 *                       example: true
 *                     nextAvailable:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-10-20T10:00:00Z"
 *                 typer:
 *                   type: object
 *                   properties:
 *                     available:
 *                       type: boolean
 *                     nextAvailable:
 *                       type: string
 *                       format: date-time
 *                 gemFever:
 *                   type: object
 *                   properties:
 *                     available:
 *                       type: boolean
 *                     nextAvailable:
 *                       type: string
 *                       format: date-time
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/cooldowns', gamesController.getGameCooldowns);

/**
 * @swagger
 * /api/games/start:
 *   post:
 *     summary: Start mini-game
 *     tags: [Games]
 *     description: Initialize new mini-game session (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - gameType
 *             properties:
 *               gameType:
 *                 type: string
 *                 enum: [match, typer, gemFever]
 *                 description: Type of mini-game to start
 *                 example: "match"
 *     responses:
 *       200:
 *         description: Game session started
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 gameId:
 *                   type: string
 *                   example: "game_12345abc"
 *                 gameType:
 *                   type: string
 *                   example: "match"
 *                 startTime:
 *                   type: string
 *                   format: date-time
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       429:
 *         description: Game on cooldown
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Game is on cooldown"
 *                 nextAvailable:
 *                   type: string
 *                   format: date-time
 */
router.post('/start', gamesController.startMiniGame);

/**
 * @swagger
 * /api/games/finish:
 *   post:
 *     summary: Finish mini-game and claim reward
 *     tags: [Games]
 *     description: Complete mini-game session and receive item reward (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - gameId
 *               - score
 *             properties:
 *               gameId:
 *                 type: string
 *                 description: Game session ID from start endpoint
 *                 example: "game_12345abc"
 *               score:
 *                 type: integer
 *                 description: Player's score
 *                 example: 1500
 *     responses:
 *       200:
 *         description: Game completed, reward granted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 reward:
 *                   $ref: '#/components/schemas/Item'
 *                 score:
 *                   type: integer
 *                   example: 1500
 *                 nextAvailable:
 *                   type: string
 *                   format: date-time
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: Game session not found
 */
router.post('/finish', gamesController.finishMiniGame);

module.exports = router;
