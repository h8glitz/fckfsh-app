const express = require('express');
const router = express.Router();
const migrationController = require('../controllers/migrationController');
const { authMiddleware, roleMiddleware } = require('../../shared');
const { requireAdmin } = roleMiddleware;

// All migration routes require admin authentication
router.use(authMiddleware);
router.use(requireAdmin);

/**
 * @swagger
 * /api/files/migration/start:
 *   post:
 *     summary: Start file migration to S3 (Admin only)
 *     tags: [Files]
 *     description: Begin migrating local files to S3 storage
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Migration started
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Migration started"
 *                 migrationId:
 *                   type: string
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/start', migrationController.startMigration);

/**
 * @swagger
 * /api/files/migration/pause:
 *   post:
 *     summary: Pause file migration (Admin only)
 *     tags: [Files]
 *     description: Pause the ongoing file migration process
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Migration paused
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/pause', migrationController.pauseMigration);

/**
 * @swagger
 * /api/files/migration/status:
 *   get:
 *     summary: Get migration status (Admin only)
 *     tags: [Files]
 *     description: Retrieve the current status of file migration
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Migration status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [idle, running, paused, completed, failed]
 *                 totalFiles:
 *                   type: integer
 *                 migratedFiles:
 *                   type: integer
 *                 failedFiles:
 *                   type: integer
 *                 progress:
 *                   type: number
 *                   description: Percentage (0-100)
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/status', migrationController.getMigrationStatus);

/**
 * @swagger
 * /api/files/migration/logs:
 *   get:
 *     summary: Get migration logs (Admin only)
 *     tags: [Files]
 *     description: Retrieve detailed logs from file migration process
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *     responses:
 *       200:
 *         description: Migration logs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 logs:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       timestamp:
 *                         type: string
 *                         format: date-time
 *                       level:
 *                         type: string
 *                         enum: [info, warning, error]
 *                       message:
 *                         type: string
 *                       fileId:
 *                         type: integer
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get('/logs', migrationController.getMigrationLogs);

/**
 * @swagger
 * /api/files/migration/retry-failed:
 *   post:
 *     summary: Retry failed file migrations (Admin only)
 *     tags: [Files]
 *     description: Retry migrating files that failed during previous migration attempts
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Retry initiated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Retrying failed migrations"
 *                 count:
 *                   type: integer
 *                   description: Number of files to retry
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/retry-failed', migrationController.retryFailedMigration);

module.exports = router;
