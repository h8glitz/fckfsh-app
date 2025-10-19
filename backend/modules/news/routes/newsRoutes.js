const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const commentController = require('../controllers/commentController');
const {
  authMiddleware,
  optionalAuthMiddleware,
  uploadMiddleware,
  deduplicateMiddleware,
} = require('../../shared');

/**
 * @swagger
 * /api/news:
 *   get:
 *     summary: Get all approved news
 *     tags: [News]
 *     description: Retrieve list of all approved news articles (authentication optional for view count)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *       - in: query
 *         name: brandId
 *         schema:
 *           type: integer
 *         description: Filter by brand ID
 *     responses:
 *       200:
 *         description: List of news articles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 news:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/News'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 */
router.get('/', optionalAuthMiddleware, newsController.getAllNews);

/**
 * @swagger
 * /api/news/{id}:
 *   get:
 *     summary: Get news article by ID
 *     tags: [News]
 *     description: Retrieve specific news article with author and brand information
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     responses:
 *       200:
 *         description: News article details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/News'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id', optionalAuthMiddleware, newsController.getNewsById);

/**
 * @swagger
 * /api/news:
 *   post:
 *     summary: Create news article (for moderation)
 *     tags: [News]
 *     description: Submit news article for moderation (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 description: News title
 *                 example: "New Fashion Collection 2025"
 *               content:
 *                 type: string
 *                 description: News content (HTML supported)
 *                 example: "<p>Check out our latest collection...</p>"
 *               brandId:
 *                 type: integer
 *                 description: Brand ID (optional)
 *                 example: 42
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: News cover image (optional)
 *     responses:
 *       201:
 *         description: News article created (pending moderation)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/News'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/', authMiddleware, uploadMiddleware.single('image'), newsController.createNews);

/**
 * @swagger
 * /api/news/{id}:
 *   put:
 *     summary: Update news article
 *     tags: [News]
 *     description: Update existing news article (author or admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: News article updated
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/News'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *   delete:
 *     summary: Delete news article
 *     tags: [News]
 *     description: Delete news article (author or admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     responses:
 *       200:
 *         description: News article deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "News deleted successfully"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete('/:id', authMiddleware, newsController.deleteNews);

/**
 * @swagger
 * /api/news/moderate/{id}:
 *   post:
 *     summary: Moderate news article (Admin only)
 *     tags: [News]
 *     description: Approve or reject news article pending moderation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - approved
 *             properties:
 *               approved:
 *                 type: boolean
 *                 description: Approval decision
 *                 example: true
 *               rejectionReason:
 *                 type: string
 *                 description: Reason if rejected
 *                 example: "Content violates community guidelines"
 *     responses:
 *       200:
 *         description: News moderation completed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/News'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/moderate/:id', authMiddleware, newsController.moderateNews);

/**
 * @swagger
 * /api/news/moderation/{id}:
 *   put:
 *     summary: Update news in moderation queue
 *     tags: [News]
 *     description: Update news article while in moderation (author only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: News updated (still pending approval)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/News'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put(
  '/moderation/:id',
  authMiddleware,
  uploadMiddleware.single('image'),
  newsController.updateNewsNoApprove
);

/**
 * @swagger
 * /api/news/moderation/pending:
 *   get:
 *     summary: Get news pending moderation (Admin only)
 *     tags: [News]
 *     description: Retrieve all news articles waiting for moderation approval
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending news articles
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/News'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/moderation/pending', authMiddleware, newsController.getNewsForModeration);

/**
 * @swagger
 * /api/news/{id}/view:
 *   post:
 *     summary: Increment news view count
 *     tags: [News]
 *     description: Track news article view (authentication optional)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     responses:
 *       200:
 *         description: View count incremented
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 views:
 *                   type: integer
 *                   example: 42
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/:id/view', optionalAuthMiddleware, newsController.incrementViews);

/**
 * @swagger
 * /api/news/{id}/like:
 *   post:
 *     summary: Toggle like on news article
 *     tags: [News]
 *     description: Like or unlike news article (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     responses:
 *       200:
 *         description: Like toggled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 liked:
 *                   type: boolean
 *                   example: true
 *                 likesCount:
 *                   type: integer
 *                   example: 15
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 *   get:
 *     summary: Check if user liked news article
 *     tags: [News]
 *     description: Get current user's like status for news article
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     responses:
 *       200:
 *         description: Like status retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 liked:
 *                   type: boolean
 *                   example: false
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/:id/like', authMiddleware, deduplicateMiddleware, newsController.toggleLikeNews);
router.get('/:id/like', authMiddleware, newsController.checkUserLike);

/**
 * @swagger
 * /api/news/{newsId}/comments:
 *   get:
 *     summary: Get news article comments
 *     tags: [News]
 *     description: Retrieve all comments for specific news article
 *     parameters:
 *       - in: path
 *         name: newsId
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     responses:
 *       200:
 *         description: List of comments
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   content:
 *                     type: string
 *                   userId:
 *                     type: integer
 *                   username:
 *                     type: string
 *                   createdAt:
 *                     type: string
 *                     format: date-time
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *   post:
 *     summary: Add comment to news article
 *     tags: [News]
 *     description: Post new comment on news article (requires authentication)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: newsId
 *         required: true
 *         schema:
 *           type: integer
 *         description: News article ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *                 description: Comment text
 *                 example: "Great article!"
 *     responses:
 *       201:
 *         description: Comment created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 content:
 *                   type: string
 *                 userId:
 *                   type: integer
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.get('/:newsId/comments', commentController.getCommentsByNewsId);
router.post(
  '/:newsId/comments',
  authMiddleware,
  deduplicateMiddleware,
  commentController.addComment
);

/**
 * @swagger
 * /api/news/comments/{id}:
 *   put:
 *     summary: Update comment
 *     tags: [News]
 *     description: Update existing comment (author only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Comment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: Comment updated
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *   delete:
 *     summary: Delete comment
 *     tags: [News]
 *     description: Delete comment (author or admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment deleted
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put('/comments/:id', authMiddleware, commentController.updateComment);
router.delete('/comments/:id', authMiddleware, commentController.deleteComment);

module.exports = router;
