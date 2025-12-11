const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referralController');
const { authMiddleware } = require('../../shared');

// Все маршруты требуют аутентификации
router.use(authMiddleware);

/**
 * @swagger
 * /api/users/referral/code:
 *   get:
 *     summary: Get or create referral code
 *     tags: [Users]
 *     description: Retrieve the user's referral code (creates one if doesn't exist)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Referral code retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 code:
 *                   type: string
 *                   example: "REF123ABC"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/code', referralController.getReferralCode);

/**
 * @swagger
 * /api/users/referral/stats:
 *   get:
 *     summary: Get referral statistics
 *     tags: [Users]
 *     description: Retrieve statistics about the user's referrals
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Referral statistics retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalReferrals:
 *                   type: integer
 *                   example: 15
 *                 activeReferrals:
 *                   type: integer
 *                   example: 12
 *                 totalRewards:
 *                   type: number
 *                   example: 500
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/stats', referralController.getReferralStats);

/**
 * @swagger
 * /api/users/referral/apply:
 *   post:
 *     summary: Apply referral code
 *     tags: [Users]
 *     description: Apply a referral code to receive rewards
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - code
 *             properties:
 *               code:
 *                 type: string
 *                 description: Referral code to apply
 *                 example: "REF123ABC"
 *     responses:
 *       200:
 *         description: Referral code applied successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Referral code applied"
 *                 reward:
 *                   type: number
 *                   example: 100
 *       400:
 *         description: Invalid or already used code
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/apply', referralController.processReferralCode);

/**
 * @swagger
 * /api/users/referral/friends:
 *   get:
 *     summary: Get friends (referrals) list
 *     tags: [Users]
 *     description: Retrieve list of users who used your referral code
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Friends list retrieved
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/friends', referralController.getFriends);

/**
 * @swagger
 * /api/referral/withdraw:
 *   post:
 *     summary: Withdraw referral earnings
 *     tags: [Users]
 *     description: Transfer referral earnings to main coin balance
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Earnings withdrawn successfully
 *       400:
 *         description: No earnings to withdraw
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/withdraw', referralController.withdrawReferralEarnings);

module.exports = router;
