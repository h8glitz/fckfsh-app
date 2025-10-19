const express = require('express');
const router = express.Router();
const tradeController = require('../controllers/tradeController');
const { authMiddleware } = require('../../shared');

/**
 * @swagger
 * /api/trades:
 *   get:
 *     summary: Get user's trade offers
 *     tags: [Exchange]
 *     description: Retrieve all trade offers for authenticated user (sent and received)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, accepted, rejected, cancelled]
 *         description: Filter by trade status
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [sent, received]
 *         description: Filter by trade direction
 *     responses:
 *       200:
 *         description: List of trade offers
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   fromUserId:
 *                     type: integer
 *                   toUserId:
 *                     type: integer
 *                   status:
 *                     type: string
 *                     enum: [pending, accepted, rejected, cancelled]
 *                   offeredItems:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/Item'
 *                   requestedItems:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/Item'
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/', authMiddleware, tradeController.getUserTrades);

/**
 * @swagger
 * /api/trades/{id}:
 *   get:
 *     summary: Get trade offer by ID
 *     tags: [Exchange]
 *     description: Retrieve specific trade offer details
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Trade offer ID
 *     responses:
 *       200:
 *         description: Trade offer details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 fromUser:
 *                   $ref: '#/components/schemas/User'
 *                 toUser:
 *                   $ref: '#/components/schemas/User'
 *                 status:
 *                   type: string
 *                 offeredItems:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Item'
 *                 requestedItems:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Item'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id', authMiddleware, tradeController.getTradeById);

/**
 * @swagger
 * /api/trades:
 *   post:
 *     summary: Create trade offer
 *     tags: [Exchange]
 *     description: Create new trade offer to another user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - toUserId
 *               - offeredItemIds
 *               - requestedItemIds
 *             properties:
 *               toUserId:
 *                 type: integer
 *                 description: Target user ID for trade
 *                 example: 42
 *               offeredItemIds:
 *                 type: array
 *                 description: Item IDs to offer
 *                 items:
 *                   type: integer
 *                 example: [1, 5, 12]
 *               requestedItemIds:
 *                 type: array
 *                 description: Item IDs to request
 *                 items:
 *                   type: integer
 *                 example: [7, 9]
 *               message:
 *                 type: string
 *                 description: Optional message for recipient
 *                 example: "Fair trade?"
 *     responses:
 *       201:
 *         description: Trade offer created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 status:
 *                   type: string
 *                   example: "pending"
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         description: User or items not found
 */
router.post('/', authMiddleware, tradeController.createTrade);

/**
 * @swagger
 * /api/trades/{id}/accept:
 *   post:
 *     summary: Accept trade offer
 *     tags: [Exchange]
 *     description: Accept pending trade offer (recipient only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Trade offer ID
 *     responses:
 *       200:
 *         description: Trade accepted, items exchanged
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Trade completed successfully"
 *                 trade:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: integer
 *                     status:
 *                       type: string
 *                       example: "accepted"
 *       400:
 *         description: Trade already processed or invalid state
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/:id/accept', authMiddleware, tradeController.acceptTrade);

/**
 * @swagger
 * /api/trades/{id}/reject:
 *   post:
 *     summary: Reject trade offer
 *     tags: [Exchange]
 *     description: Reject pending trade offer (recipient only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Trade offer ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 description: Optional rejection reason
 *                 example: "Not interested"
 *     responses:
 *       200:
 *         description: Trade rejected
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Trade rejected"
 *       400:
 *         description: Trade already processed
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/:id/reject', authMiddleware, tradeController.rejectTrade);

/**
 * @swagger
 * /api/trades/{id}/cancel:
 *   post:
 *     summary: Cancel trade offer
 *     tags: [Exchange]
 *     description: Cancel pending trade offer (sender only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Trade offer ID
 *     responses:
 *       200:
 *         description: Trade cancelled
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Trade cancelled"
 *       400:
 *         description: Trade already processed or cannot be cancelled
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/:id/cancel', authMiddleware, tradeController.cancelTrade);

module.exports = router;
