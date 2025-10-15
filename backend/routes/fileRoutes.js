const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const authMiddleware = require('../middlewares/authMiddleware');
const multer = require('multer');

// Configure multer for memory storage (S3 upload)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'model/gltf-binary'];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: JPG, PNG, WEBP, GLB'), false);
    }
  }
});

// Get system file (public access for Scene.glb etc.)
router.get('/system/:filename', fileController.getSystemFile);

// File upload (authenticated users only)
router.post('/upload', authMiddleware, upload.single('file'), fileController.uploadFile);

// Get pre-signed URL for single file (authenticated users only)
router.post('/presigned-url', authMiddleware, fileController.getPresignedUrl);

// Get pre-signed URLs for multiple files (authenticated users only)
router.post('/presigned-urls', authMiddleware, fileController.getPresignedUrls);

// Get file by ID (authenticated users only)
router.get('/:id', authMiddleware, fileController.getFileById);

// List files with filters (authenticated users only)
router.get('/', authMiddleware, fileController.listFiles);

module.exports = router;

