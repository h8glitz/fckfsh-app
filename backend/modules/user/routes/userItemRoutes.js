const express = require('express');
const router = express.Router();
const userItemController = require('../controllers/userItemController');
const { authMiddleware } = require('../../shared');

/**
 * @swagger
 * /api/users/items/inventory:
 *   get:
 *     summary: Get current user's inventory
 *     tags: [Users]
 *     description: Retrieve all items in the authenticated user's inventory
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Inventory retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Item'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/inventory', authMiddleware, userItemController.getUserInventory);

/**
 * @swagger
 * /api/users/items/inventory/{userId}:
 *   get:
 *     summary: Get another user's inventory
 *     tags: [Users]
 *     description: Retrieve all items in specified user's inventory
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *         example: 42
 *     responses:
 *       200:
 *         description: Inventory retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Item'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/inventory/:userId', authMiddleware, userItemController.getUserInventoryByUser);

/**
 * @swagger
 * /api/users/items/toggle-equip/{userItemId}:
 *   post:
 *     summary: Toggle item equipment
 *     tags: [Users]
 *     description: Equip or unequip an item from inventory
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userItemId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User item ID
 *         example: 123
 *     responses:
 *       200:
 *         description: Item equipment toggled
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 equipped:
 *                   type: boolean
 *                   example: true
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/toggle-equip/:userItemId', authMiddleware, userItemController.toggleEquipItem);

/**
 * @swagger
 * /api/users/items/equipped/current:
 *   get:
 *     summary: Get current user's equipped items
 *     tags: [Users]
 *     description: Retrieve all equipped items for authenticated user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Equipped items retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Item'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/equipped/current', authMiddleware, userItemController.getCurrentUserEquippedItems);

/**
 * @swagger
 * /api/users/items/equipped/{userId}:
 *   get:
 *     summary: Get user's equipped items
 *     tags: [Users]
 *     description: Retrieve all equipped items for specified user (public)
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User ID
 *         example: 42
 *     responses:
 *       200:
 *         description: Equipped items retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Item'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/equipped/:userId', userItemController.getUserEquippedItems);

/**
 * @swagger
 * /api/users/items/discard/{userItemId}:
 *   post:
 *     summary: Discard item from inventory
 *     tags: [Users]
 *     description: Remove an item from user's inventory permanently
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userItemId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User item ID to discard
 *         example: 123
 *     responses:
 *       200:
 *         description: Item discarded successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/discard/:userItemId', authMiddleware, userItemController.discardItem);

/**
 * @swagger
 * /api/users/items/transfer/{userItemId}:
 *   post:
 *     summary: Transfer item to another user
 *     tags: [Users]
 *     description: Transfer an item from your inventory to another user
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userItemId
 *         required: true
 *         schema:
 *           type: integer
 *         description: User item ID to transfer
 *         example: 123
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - targetUserId
 *             properties:
 *               targetUserId:
 *                 type: integer
 *                 description: ID of user to receive the item
 *                 example: 42
 *     responses:
 *       200:
 *         description: Item transferred successfully
 *       400:
 *         description: Cannot transfer to yourself or invalid user
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/transfer/:userItemId', authMiddleware, userItemController.transferItemToUser);

module.exports = router;
