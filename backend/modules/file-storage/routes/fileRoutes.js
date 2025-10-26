const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();
const fileController = require('../controllers/fileController');
const { authMiddleware, validationMiddleware } = require('../../shared');
const { handleValidationErrors } = validationMiddleware;
const multer = require('multer');
const {
  validateFileUpload,
  validatePresignedUrl,
  validatePresignedUrls,
  validateFileId,
  validateSystemFilename,
} = require('../validation/fileValidation');

// ============================================================
// P0 SECURITY: File upload rate limiter (T006)
// ============================================================
// Stricter rate limiting for file uploads
const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.UPLOAD_RATE_LIMIT_MAX) || 20, // Configurable via .env, default: 20 uploads
  message: 'Too many file uploads, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Configure multer for memory storage (S3 upload)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'model/gltf-binary'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: JPG, PNG, WEBP, GLB'), false);
    }
  },
});

// ============================================================
// P0 SECURITY: File-storage endpoints with validation (T017)
// ============================================================

/**
 * @swagger
 * /api/files/system/{filename}:
 *   get:
 *     summary: Get system file
 *     tags: [Files]
 *     description: Download system files like Scene.glb (public access)
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: System filename
 *         example: "Scene.glb"
 *     responses:
 *       200:
 *         description: File data or redirect to S3
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get(
  '/system/:filename',
  validateSystemFilename,
  handleValidationErrors,
  fileController.getSystemFile
);

/**
 * @swagger
 * /api/files/upload:
 *   post:
 *     summary: Upload file to S3
 *     tags: [Files]
 *     description: Upload a file to S3 storage (rate limited - 20 uploads per 15 minutes)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - category
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: File to upload (max 50MB)
 *               category:
 *                 type: string
 *                 enum: [avatars, logos, news, items/images, items/models, shows]
 *                 description: File category for organization
 *                 example: "avatars"
 *     responses:
 *       200:
 *         description: File uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 file:
 *                   $ref: '#/components/schemas/File'
 *                 url:
 *                   type: string
 *                   description: Public URL to access file
 *       400:
 *         description: Invalid file type or size
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       413:
 *         description: File size exceeds 50MB limit
 *       429:
 *         $ref: '#/components/responses/RateLimitError'
 */
router.post(
  '/upload',
  uploadLimiter,
  authMiddleware,
  upload.single('file'),
  validateFileUpload,
  handleValidationErrors,
  fileController.uploadFile
);

/**
 * @swagger
 * /api/files/presigned-url:
 *   post:
 *     summary: Get pre-signed URL for single file
 *     tags: [Files]
 *     description: Generate a pre-signed URL to access a private file in S3
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fileId
 *             properties:
 *               fileId:
 *                 type: integer
 *                 description: File ID from database
 *                 example: 123
 *               expiresIn:
 *                 type: integer
 *                 description: URL expiration time in seconds (default 3600)
 *                 example: 3600
 *     responses:
 *       200:
 *         description: Pre-signed URL generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 url:
 *                   type: string
 *                   description: Pre-signed URL
 *                   example: "https://s3.cloud.ru/bucket/file?..."
 *                 expiresAt:
 *                   type: string
 *                   format: date-time
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.post(
  '/presigned-url',
  authMiddleware,
  validatePresignedUrl,
  handleValidationErrors,
  fileController.getPresignedUrl
);

/**
 * @swagger
 * /api/files/presigned-urls:
 *   post:
 *     summary: Get pre-signed URLs for multiple files
 *     tags: [Files]
 *     description: Generate pre-signed URLs for multiple files (batch operation)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fileIds
 *             properties:
 *               fileIds:
 *                 type: array
 *                 items:
 *                   type: integer
 *                 description: Array of file IDs
 *                 example: [123, 456, 789]
 *               expiresIn:
 *                 type: integer
 *                 description: URL expiration time in seconds
 *                 example: 3600
 *     responses:
 *       200:
 *         description: Pre-signed URLs generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 urls:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       fileId:
 *                         type: integer
 *                       url:
 *                         type: string
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post(
  '/presigned-urls',
  authMiddleware,
  validatePresignedUrls,
  handleValidationErrors,
  fileController.getPresignedUrls
);

/**
 * @swagger
 * /api/files/{id}:
 *   get:
 *     summary: Get file by ID
 *     tags: [Files]
 *     description: Retrieve file metadata by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: File ID
 *         example: 123
 *     responses:
 *       200:
 *         description: File metadata
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/File'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 */
router.get(
  '/:id',
  authMiddleware,
  validateFileId,
  handleValidationErrors,
  fileController.getFileById
);

/**
 * @swagger
 * /api/files:
 *   get:
 *     summary: List files with filters
 *     tags: [Files]
 *     description: Retrieve list of files with optional filters
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [avatars, logos, news, items/images, items/models, shows]
 *         description: Filter by category
 *       - in: query
 *         name: uploadedBy
 *         schema:
 *           type: integer
 *         description: Filter by uploader user ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: List of files
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 files:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/File'
 *                 pagination:
 *                   $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/', authMiddleware, fileController.listFiles);

module.exports = router;
