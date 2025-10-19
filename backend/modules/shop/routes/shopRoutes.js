const express = require('express');
const router = express.Router();
const {
  getShopItems,
  getShopStatus,
  forceUpdateShop,
  createStarsInvoice,
  handleStarsWebhook,
  getStarsPackages,
} = require('../controllers/shopController');
const itemController = require('../../item/controllers/itemController');
const { buyItem } = itemController;
const { authMiddleware, roleMiddleware, validationMiddleware } = require('../../shared');
const { requireAdmin } = roleMiddleware;
const { handleValidationErrors } = validationMiddleware;
const {
  validatePurchaseItem,
  validateCreateStarsInvoice,
  validateStarsWebhook,
  validatePaymentStatus,
} = require('../validation/shopValidation');

// ============================================================
// P0 SECURITY: Shop endpoints with validation (T015)
// ============================================================

/**
 * @swagger
 * /api/shop/items:
 *   get:
 *     summary: Get shop items
 *     tags: [Shop]
 *     description: Retrieve all items currently available in the shop
 *     responses:
 *       200:
 *         description: List of shop items
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 allOf:
 *                   - $ref: '#/components/schemas/Shop'
 *                   - type: object
 *                     properties:
 *                       item:
 *                         $ref: '#/components/schemas/Item'
 */
router.get('/items', getShopItems);

/**
 * @swagger
 * /api/shop/status:
 *   get:
 *     summary: Get shop status
 *     tags: [Shop]
 *     description: Check if shop is open and when it will refresh
 *     responses:
 *       200:
 *         description: Shop status information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 isOpen:
 *                   type: boolean
 *                   example: true
 *                 nextRefresh:
 *                   type: string
 *                   format: date-time
 *                 itemCount:
 *                   type: integer
 *                   example: 15
 */
router.get('/status', getShopStatus);

/**
 * @swagger
 * /api/shop/purchase/item:
 *   post:
 *     summary: Purchase an item from shop
 *     tags: [Shop]
 *     description: Buy an item from the shop using coins
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - itemId
 *               - quantity
 *             properties:
 *               itemId:
 *                 type: integer
 *                 description: Item ID to purchase
 *                 example: 123
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 description: Quantity to purchase
 *                 example: 1
 *     responses:
 *       200:
 *         description: Purchase successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Item purchased successfully"
 *                 userItem:
 *                   type: object
 *       400:
 *         description: Insufficient balance or invalid quantity
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.post(
  '/purchase/item',
  authMiddleware,
  validatePurchaseItem,
  handleValidationErrors,
  buyItem
);

/**
 * @swagger
 * /api/shop/admin/refresh-items:
 *   post:
 *     summary: Force refresh shop items (Admin only)
 *     tags: [Shop]
 *     description: Manually refresh the shop inventory (admin only)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Shop refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Shop items refreshed"
 *                 itemCount:
 *                   type: integer
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 */
router.post('/admin/refresh-items', authMiddleware, requireAdmin, forceUpdateShop);

/**
 * @swagger
 * /api/shop/stars/packages:
 *   get:
 *     summary: Get Telegram Stars packages
 *     tags: [Shop]
 *     description: Retrieve available Telegram Stars packages for purchasing coins
 *     responses:
 *       200:
 *         description: List of Stars packages
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                     example: "package_100"
 *                   stars:
 *                     type: integer
 *                     description: Cost in Telegram Stars
 *                     example: 100
 *                   coins:
 *                     type: integer
 *                     description: Coins received
 *                     example: 1000
 *                   bonus:
 *                     type: integer
 *                     description: Bonus coins
 *                     example: 100
 */
router.get('/stars/packages', getStarsPackages);

/**
 * @swagger
 * /api/shop/stars/create-invoice:
 *   post:
 *     summary: Create Telegram Stars invoice
 *     tags: [Shop]
 *     description: Create an invoice for purchasing coins with Telegram Stars
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - packageId
 *             properties:
 *               packageId:
 *                 type: string
 *                 description: Stars package ID
 *                 example: "package_100"
 *     responses:
 *       200:
 *         description: Invoice created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 invoiceLink:
 *                   type: string
 *                   description: Telegram payment link
 *                   example: "https://t.me/$..."
 *                 paymentId:
 *                   type: string
 *                   description: Payment tracking ID
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post(
  '/stars/create-invoice',
  authMiddleware,
  validateCreateStarsInvoice,
  handleValidationErrors,
  createStarsInvoice
);

/**
 * @swagger
 * /api/shop/stars/payment-status/{paymentId}:
 *   get:
 *     summary: Check Stars payment status
 *     tags: [Shop]
 *     description: Check the status of a Telegram Stars payment
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: paymentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Payment ID from invoice creation
 *     responses:
 *       200:
 *         description: Payment status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 status:
 *                   type: string
 *                   enum: [pending, completed, failed]
 *                   example: "completed"
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get(
  '/stars/payment-status/:paymentId',
  authMiddleware,
  validatePaymentStatus,
  handleValidationErrors,
  (req, res) => {
    // Заглушка для проверки статуса платежа
    res.json({ success: true, message: 'Payment status checked' });
  }
);

/**
 * @swagger
 * /api/shop/stars/webhook:
 *   post:
 *     summary: Telegram Stars webhook
 *     tags: [Shop]
 *     description: Webhook endpoint for Telegram Stars payment notifications (internal use)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               paymentId:
 *                 type: string
 *               status:
 *                 type: string
 *               userId:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Webhook processed
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 */
router.post('/stars/webhook', validateStarsWebhook, handleValidationErrors, handleStarsWebhook);

module.exports = router;
