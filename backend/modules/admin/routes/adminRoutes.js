const express = require('express');
const router = express.Router();
const { authMiddleware, uploadMiddleware, roleMiddleware } = require('../../shared');
const { requireAdmin, requireModerator, requireEditor } = roleMiddleware;
const itemController = require('../../item/controllers/itemController');
const newsController = require('../../news/controllers/newsController');
const adminShowController = require('../controllers/adminShowController');

/**
 * @swagger
 * /api/admin/items:
 *   get:
 *     summary: Get all items (Moderator+)
 *     tags: [Admin]
 *     description: Admin endpoint to view all items in catalog
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all items
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/items', authMiddleware, requireModerator, itemController.getAllItems);

/**
 * @swagger
 * /api/admin/items/{id}:
 *   get:
 *     summary: Get item by ID (Moderator+)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Item details
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/items/:id', authMiddleware, requireModerator, itemController.getItemById);

/**
 * @swagger
 * /api/admin/items:
 *   post:
 *     summary: Create new item (Moderator+)
 *     tags: [Admin]
 *     description: Create new fashion item in catalog
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - rarity
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *               rarity:
 *                 type: string
 *                 enum: [common, rare, epic, legendary, mythic]
 *               category:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *               model3d:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Item created
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post(
  '/items',
  authMiddleware,
  requireModerator,
  uploadMiddleware.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model3d', maxCount: 1 },
  ]),
  itemController.createItem
);

/**
 * @swagger
 * /api/admin/items/{id}:
 *   put:
 *     summary: Update item (Moderator+)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated
 *   delete:
 *     summary: Delete item (Moderator+)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Item deleted
 */
router.put(
  '/items/:id',
  authMiddleware,
  requireModerator,
  uploadMiddleware.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model3d', maxCount: 1 },
  ]),
  itemController.updateItem
);
router.delete('/items/:id', authMiddleware, requireModerator, itemController.deleteItem);

/**
 * @swagger
 * /api/admin/give-item:
 *   post:
 *     summary: Give item to user (Admin only)
 *     tags: [Admin]
 *     description: Directly grant item to specific user
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - itemId
 *             properties:
 *               userId:
 *                 type: integer
 *               itemId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Item granted to user
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/give-item', authMiddleware, requireAdmin, itemController.giveItemToUser);

/**
 * @swagger
 * /api/admin/news:
 *   get:
 *     summary: Get all news (Editor+)
 *     tags: [Admin]
 *     description: Admin endpoint to view all news articles
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all news
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/news', authMiddleware, requireEditor, newsController.getAllNews);

/**
 * @swagger
 * /api/admin/news/{id}:
 *   get:
 *     summary: Get news by ID (Editor+)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: News details
 *   put:
 *     summary: Update news (Editor+)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: News updated
 *   delete:
 *     summary: Delete news (Editor+)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: News deleted
 */
router.get('/news/:id', authMiddleware, requireEditor, newsController.getNewsById);
router.put(
  '/news/:id',
  authMiddleware,
  requireEditor,
  uploadMiddleware.single('image'),
  newsController.updateNews
);
router.delete('/news/:id', authMiddleware, requireEditor, newsController.deleteNews);

/**
 * @swagger
 * /api/admin/shows:
 *   get:
 *     summary: Get all fashion shows (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all shows
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *   post:
 *     summary: Create new show (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - category
 *             properties:
 *               name:
 *                 type: string
 *               category:
 *                 type: string
 *                 enum: [rookie, amateur, pro, elite, legendary]
 *     responses:
 *       201:
 *         description: Show created
 */
router.get('/shows', authMiddleware, requireAdmin, adminShowController.getAllShows);
router.post('/shows', authMiddleware, requireAdmin, adminShowController.createShow);

/**
 * @swagger
 * /api/admin/shows/{showId}:
 *   put:
 *     summary: Update show (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: showId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Show updated
 *   delete:
 *     summary: Delete show (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: showId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Show deleted
 */
router.put('/shows/:showId', authMiddleware, requireAdmin, adminShowController.updateShow);
router.delete('/shows/:showId', authMiddleware, requireAdmin, adminShowController.deleteShow);

/**
 * @swagger
 * /api/admin/shows/stats:
 *   get:
 *     summary: Get shows statistics (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Shows statistics
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/shows/stats', authMiddleware, requireAdmin, adminShowController.getShowsStats);

/**
 * @swagger
 * /api/admin/shows/participations:
 *   get:
 *     summary: Get all show participations (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all participations
 */
router.get(
  '/shows/participations',
  authMiddleware,
  requireAdmin,
  adminShowController.getParticipations
);

/**
 * @swagger
 * /api/admin/shows/participations/{participationId}:
 *   put:
 *     summary: Force complete participation (Admin only)
 *     tags: [Admin]
 *     description: Manually complete user's show participation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: participationId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Participation completed
 */
router.put(
  '/shows/participations/:participationId',
  authMiddleware,
  requireAdmin,
  adminShowController.forceCompleteParticipation
);

module.exports = router;
