const express = require('express');
const router = express.Router();
const { authMiddleware, validationMiddleware } = require('../../shared');
const { handleValidationErrors } = validationMiddleware;
const {
  getShows,
  startShow,
  getParticipation,
  completeStage,
  abandonShow,
} = require('../controllers/showController');
const {
  validateStartShow,
  validateParticipationId,
  validateCompleteStage,
  validateAbandonShow,
} = require('../validation/showValidation');

// ============================================================
// P0 SECURITY: Show endpoints with validation (T016)
// ============================================================

/**
 * @swagger
 * /api/shows:
 *   get:
 *     summary: Get all available shows
 *     tags: [Shows]
 *     description: Retrieve list of all available fashion shows
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [rookie, amateur, pro, elite, legendary]
 *         description: Filter by show category
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [registration, active, voting, completed, abandoned]
 *         description: Filter by show status
 *     responses:
 *       200:
 *         description: List of shows
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Show'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/', authMiddleware, getShows);

/**
 * @swagger
 * /api/shows/{showId}/start:
 *   post:
 *     summary: Start participation in a show
 *     tags: [Shows]
 *     description: Begin participating in a fashion show
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: showId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Show ID to participate in
 *     responses:
 *       200:
 *         description: Participation started
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 participationId:
 *                   type: integer
 *                   example: 123
 *                 show:
 *                   $ref: '#/components/schemas/Show'
 *                 currentStage:
 *                   type: integer
 *                   example: 1
 *       400:
 *         description: Show not available or already participating
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post('/:showId/start', authMiddleware, validateStartShow, handleValidationErrors, startShow);

/**
 * @swagger
 * /api/shows/participation/{participationId}:
 *   get:
 *     summary: Get participation details
 *     tags: [Shows]
 *     description: Retrieve information about current show participation
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: participationId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Participation ID
 *     responses:
 *       200:
 *         description: Participation details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: integer
 *                 show:
 *                   $ref: '#/components/schemas/Show'
 *                 currentStage:
 *                   type: integer
 *                 score:
 *                   type: integer
 *                 status:
 *                   type: string
 *                   enum: [active, completed, abandoned]
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get(
  '/participation/:participationId',
  authMiddleware,
  validateParticipationId,
  handleValidationErrors,
  getParticipation
);

/**
 * @swagger
 * /api/shows/participation/{participationId}/complete:
 *   post:
 *     summary: Complete current stage
 *     tags: [Shows]
 *     description: Complete the current stage of the show and advance to next stage
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: participationId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Participation ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               outfitData:
 *                 type: object
 *                 description: Outfit configuration for the stage
 *     responses:
 *       200:
 *         description: Stage completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Stage completed"
 *                 nextStage:
 *                   type: integer
 *                   example: 2
 *                 reward:
 *                   type: object
 *       400:
 *         description: Cannot complete stage
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post(
  '/participation/:participationId/complete',
  authMiddleware,
  validateCompleteStage,
  handleValidationErrors,
  completeStage
);

/**
 * @swagger
 * /api/shows/participation/{participationId}/abandon:
 *   post:
 *     summary: Abandon show participation
 *     tags: [Shows]
 *     description: Leave the show and forfeit rewards
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: participationId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Participation ID
 *     responses:
 *       200:
 *         description: Show abandoned
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Show abandoned"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post(
  '/participation/:participationId/abandon',
  authMiddleware,
  validateAbandonShow,
  handleValidationErrors,
  abandonShow
);

module.exports = router;
