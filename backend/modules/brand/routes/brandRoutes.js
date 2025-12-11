const express = require('express');
const router = express.Router();
const brandController = require('../controllers');
const shared = require('../../shared');
const { authMiddleware, uploadMiddleware, deduplicateMiddleware, validationMiddleware } = shared;
const { handleValidationErrors } = validationMiddleware;
const errorHandler = shared.utils.errorHandler;
const {
  validateCreateBrand,
  validateUpdateBrand,
  validateInviteUser,
  validateJoinRequest,
  validateChangeMemberRole,
  validateBrandId,
  validateInviteId,
} = require('../validation/brandValidation');

// ============================================================
// P0 SECURITY: Brand endpoints with validation (T014)
// ============================================================

/**
 * @swagger
 * /api/brands:
 *   get:
 *     summary: Get all brands
 *     tags: [Brands]
 *     description: Retrieve list of all brands in the platform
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
 *           default: 50
 *         description: Items per page
 *     responses:
 *       200:
 *         description: List of brands
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 brands:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Brand'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 */
router.get('/', brandController.getAllBrands);

/**
 * @swagger
 * /api/brands/user:
 *   get:
 *     summary: Get current user's brands
 *     tags: [Brands]
 *     description: Retrieve all brands owned by or where user is a member
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's brands
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Brand'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/user', authMiddleware, brandController.getUserBrands);

/**
 * @swagger
 * /api/brands/subscriptions:
 *   get:
 *     summary: Get user's subscribed brands
 *     tags: [Brands]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of subscribed brands
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/subscriptions', authMiddleware, brandController.getSubscribedBrands);

/**
 * @swagger
 * /api/brands/member/{memberId}/role:
 *   put:
 *     summary: Change member role in brand
 *     tags: [Brands]
 *     description: Change the role of a brand member (owner only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand member ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [member, admin]
 *                 example: "admin"
 *     responses:
 *       200:
 *         description: Role changed successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.put(
  '/member/:memberId/role',
  authMiddleware,
  validateChangeMemberRole,
  handleValidationErrors,
  brandController.changeMemberRole
);

/**
 * @swagger
 * /api/brands/member/{memberId}:
 *   delete:
 *     summary: Remove member from brand
 *     tags: [Brands]
 *     description: Remove a member from the brand (owner/admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand member ID to remove
 *     responses:
 *       200:
 *         description: Member removed successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.delete(
  '/member/:memberId',
  authMiddleware,
  validateChangeMemberRole,
  handleValidationErrors,
  brandController.removeMember
);

/**
 * @swagger
 * /api/brands/{id}/subscribe:
 *   post:
 *     summary: Subscribe to brand
 *     tags: [Brands]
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
 *         description: Subscribed successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/:id/subscribe', authMiddleware, validateBrandId, handleValidationErrors, brandController.subscribeToBrand);

/**
 * @swagger
 * /api/brands/{id}/unsubscribe:
 *   post:
 *     summary: Unsubscribe from brand
 *     tags: [Brands]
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
 *         description: Unsubscribed successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/:id/unsubscribe', authMiddleware, validateBrandId, handleValidationErrors, brandController.unsubscribeFromBrand);

/**
 * @swagger
 * /api/brands/{id}/subscription:
 *   get:
 *     summary: Check subscription status
 *     tags: [Brands]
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
 *         description: Subscription status
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id/subscription', authMiddleware, validateBrandId, handleValidationErrors, brandController.getSubscriptionStatus);

/**
 * @swagger
 * /api/brands/{id}:
 *   get:
 *     summary: Get brand by ID
 *     tags: [Brands]
 *     description: Retrieve detailed information about a specific brand
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand ID
 *         example: 1
 *     responses:
 *       200:
 *         description: Brand details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Brand'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get('/:id', validateBrandId, handleValidationErrors, brandController.getBrandById);

/**
 * @swagger
 * /api/brands/{id}/members:
 *   get:
 *     summary: Get brand members
 *     tags: [Brands]
 *     description: Retrieve list of all members in a brand
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand ID
 *     responses:
 *       200:
 *         description: List of brand members
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   userId:
 *                     type: integer
 *                   username:
 *                     type: string
 *                   role:
 *                     type: string
 *                     enum: [owner, admin, member]
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get(
  '/:id/members',
  validateBrandId,
  handleValidationErrors,
  brandController.getBrandMembers
);

/**
 * @swagger
 * /api/brands:
 *   post:
 *     summary: Create a new brand
 *     tags: [Brands]
 *     description: Create a brand with logo upload (deduplication protected)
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
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 50
 *                 description: Brand name
 *                 example: "Fashion Empire"
 *               description:
 *                 type: string
 *                 maxLength: 500
 *                 description: Brand description
 *                 example: "A luxury fashion brand"
 *               logo:
 *                 type: string
 *                 format: binary
 *                 description: Brand logo (JPG/PNG, max 5MB)
 *     responses:
 *       201:
 *         description: Brand created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Brand'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post(
  '/',
  authMiddleware,
  deduplicateMiddleware,
  uploadMiddleware.single('logo'),
  validateCreateBrand,
  handleValidationErrors,
  brandController.createBrand
);

/**
 * @swagger
 * /api/brands/{id}:
 *   put:
 *     summary: Update brand
 *     tags: [Brands]
 *     description: Update brand information (owner only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand ID
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 50
 *               description:
 *                 type: string
 *                 maxLength: 500
 *               logo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Brand updated successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.put(
  '/:id',
  authMiddleware,
  uploadMiddleware.single('logo'),
  validateUpdateBrand,
  handleValidationErrors,
  brandController.updateBrand
);

/**
 * @swagger
 * /api/brands/{id}:
 *   delete:
 *     summary: Delete brand
 *     tags: [Brands]
 *     description: Permanently delete a brand (owner only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Brand ID
 *     responses:
 *       200:
 *         description: Brand deleted successfully
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.delete(
  '/:id',
  authMiddleware,
  validateBrandId,
  handleValidationErrors,
  brandController.deleteBrand
);

/**
 * @swagger
 * /api/brands/invite:
 *   post:
 *     summary: Invite user to brand
 *     tags: [Brands]
 *     description: Invite a user to join the brand (owner/admin only)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - brandId
 *               - userId
 *             properties:
 *               brandId:
 *                 type: integer
 *                 example: 1
 *               userId:
 *                 type: integer
 *                 example: 42
 *     responses:
 *       200:
 *         description: Invitation sent
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post(
  '/invite',
  authMiddleware,
  validateInviteUser,
  handleValidationErrors,
  brandController.inviteUser
);

/**
 * @swagger
 * /api/brands/invite/{inviteId}/accept:
 *   post:
 *     summary: Accept brand invitation
 *     tags: [Brands]
 *     description: Accept an invitation to join a brand
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: inviteId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Invitation accepted
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post(
  '/invite/:inviteId/accept',
  authMiddleware,
  validateInviteId,
  handleValidationErrors,
  brandController.acceptInvite
);

/**
 * @swagger
 * /api/brands/invite/{inviteId}/reject:
 *   post:
 *     summary: Reject brand invitation
 *     tags: [Brands]
 *     description: Decline an invitation to join a brand
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: inviteId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Invitation rejected
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post(
  '/invite/:inviteId/reject',
  authMiddleware,
  validateInviteId,
  handleValidationErrors,
  brandController.rejectInvite
);

/**
 * @swagger
 * /api/brands/invite/{inviteId}/approve:
 *   post:
 *     summary: Approve join request
 *     tags: [Brands]
 *     description: Approve a user's request to join the brand (owner/admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: inviteId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Join request approved
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post(
  '/invite/:inviteId/approve',
  authMiddleware,
  validateInviteId,
  handleValidationErrors,
  brandController.approveMemberRequest
);

/**
 * @swagger
 * /api/brands/invite/{inviteId}/reject-request:
 *   post:
 *     summary: Reject join request
 *     tags: [Brands]
 *     description: Reject a user's request to join the brand (owner/admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: inviteId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Join request rejected
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post(
  '/invite/:inviteId/reject-request',
  authMiddleware,
  validateInviteId,
  handleValidationErrors,
  brandController.rejectMemberRequest
);

/**
 * @swagger
 * /api/brands/{brandId}/stats:
 *   get:
 *     summary: Get brand statistics
 *     tags: [Brands]
 *     description: Retrieve statistics for a brand (members, items, shows, etc.)
 *     parameters:
 *       - in: path
 *         name: brandId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Brand statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 members:
 *                   type: integer
 *                 items:
 *                   type: integer
 *                 shows:
 *                   type: integer
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get(
  '/:id/stats',
  validateBrandId,
  handleValidationErrors,
  brandController.getBrandStats
);

/**
 * @swagger
 * /api/brands/join-request:
 *   post:
 *     summary: Request to join brand
 *     tags: [Brands]
 *     description: Send a request to join a brand (deduplication protected)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - brandId
 *             properties:
 *               brandId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       200:
 *         description: Join request sent
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post(
  '/join-request',
  authMiddleware,
  deduplicateMiddleware,
  validateJoinRequest,
  handleValidationErrors,
  brandController.joinBrandRequest
);

/**
 * @swagger
 * /api/brands/{brandId}/invites:
 *   get:
 *     summary: Get brand invitations
 *     tags: [Brands]
 *     description: Retrieve all pending invitations for a brand (owner/admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: brandId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of invitations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.get(
  '/:brandId/invites',
  authMiddleware,
  validateBrandId,
  handleValidationErrors,
  brandController.getBrandInvites
);

/**
 * @swagger
 * /api/brands/request-status/{brandId}:
 *   get:
 *     summary: Check join request status
 *     tags: [Brands]
 *     description: Check the status of your join request for a brand
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: brandId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Request status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [pending, approved, rejected]
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get(
  '/request-status/:brandId',
  authMiddleware,
  validateBrandId,
  handleValidationErrors,
  brandController.checkRequestStatus
);

// Error handler middleware (must be last)
router.use(errorHandler);

module.exports = router;
