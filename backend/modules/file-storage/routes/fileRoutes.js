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
  max: 20, // 20 file uploads per 15 minutes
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

// Get system file (public access for Scene.glb etc.)
router.get('/system/:filename', 
  validateSystemFilename, 
  handleValidationErrors, 
  fileController.getSystemFile,
);

// File upload (authenticated users only) - with rate limiting and validation
router.post('/upload', 
  uploadLimiter, 
  authMiddleware, 
  upload.single('file'), 
  validateFileUpload, 
  handleValidationErrors, 
  fileController.uploadFile,
);

// Get pre-signed URL for single file (authenticated users only)
router.post('/presigned-url', 
  authMiddleware, 
  validatePresignedUrl, 
  handleValidationErrors, 
  fileController.getPresignedUrl,
);

// Get pre-signed URLs for multiple files (authenticated users only)
router.post('/presigned-urls', 
  authMiddleware, 
  validatePresignedUrls, 
  handleValidationErrors, 
  fileController.getPresignedUrls,
);

// Get file by ID (authenticated users only)
router.get('/:id', 
  authMiddleware, 
  validateFileId, 
  handleValidationErrors, 
  fileController.getFileById,
);

// List files with filters (authenticated users only)
router.get('/', 
  authMiddleware, 
  fileController.listFiles,
);

module.exports = router;

