const { File } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'file-storage' });
const S3StorageService = require('../services/S3StorageService');
const FileQueueService = require('../services/FileQueueService');
const { Op } = require('sequelize');

// Default expiration time for pre-signed URLs (1 hour)
const DEFAULT_PRESIGNED_URL_EXPIRATION = 3600;

/**
 * Upload file to S3 storage
 * POST /api/files/upload
 */
exports.uploadFile = async (req, res) => {
  try {
    // Validate file is present
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_FILE',
          message: 'No file provided',
        },
      });
    }

    // Validate category
    const { category, ownerType, ownerId } = req.body;
    if (!category) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_CATEGORY',
          message: 'Category is required',
        },
      });
    }

    const allowedCategories = ['avatars', 'logos', 'news', 'item_models', 'item_images'];
    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_CATEGORY',
          message: `Category must be one of: ${allowedCategories.join(', ')}`,
        },
      });
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'model/gltf-binary'];
    if (!allowedMimeTypes.includes(req.file.mimetype)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_FILE_TYPE',
          message: 'File type not supported. Allowed: JPG, PNG, WEBP, GLB',
        },
      });
    }

    // Validate file size (50MB limit)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (req.file.size > maxSize) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'File size exceeds 50MB limit',
        },
      });
    }

    // Prepare metadata
    const metadata = {
      category,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
    };

    try {
      // Upload to S3
      const { s3Key, size } = await S3StorageService.upload(req.file.buffer, metadata);

      // Save file metadata to database
      const fileRecord = await File.create({
        category,
        originalName: req.file.originalname,
        storedName: s3Key.split('/').pop(),
        mimeType: req.file.mimetype,
        size: size,
        s3Key,
        s3Url: null, // No public URL for private buckets
        migratedAt: new Date(),
        s3Verified: true,
        ownerType: ownerType || null,
        ownerId: ownerId ? parseInt(ownerId) : null,
        uploadedBy: req.user.id,
      });

      // Generate pre-signed URL for immediate use
      const presignedUrl = await S3StorageService.getPresignedUrl(
        s3Key,
        DEFAULT_PRESIGNED_URL_EXPIRATION
      );

      // Return success response
      return res.status(201).json({
        success: true,
        data: {
          fileId: fileRecord.id,
          s3Key: fileRecord.s3Key,
          url: presignedUrl, // Pre-signed URL
          size: fileRecord.size,
          mimeType: fileRecord.mimeType,
          uploadedAt: fileRecord.createdAt,
          urlExpiresIn: DEFAULT_PRESIGNED_URL_EXPIRATION,
        },
      });
    } catch (s3Error) {
      logger.error('S3 upload failed, queueing file:', s3Error);

      // S3 unavailable - queue for later
      const fileRecord = await File.create({
        category,
        originalName: req.file.originalname,
        storedName: `queued-${Date.now()}-${req.file.originalname}`,
        mimeType: req.file.mimetype,
        size: req.file.size,
        s3Verified: false,
        ownerType: ownerType || null,
        ownerId: ownerId ? parseInt(ownerId) : null,
        uploadedBy: req.user.id,
      });

      // Enqueue file for retry
      await FileQueueService.enqueue(
        'upload',
        {
          fileBuffer: req.file.buffer.toString('base64'),
          metadata,
        },
        fileRecord
      );

      // Return success with queued flag
      return res.status(500).json({
        success: false,
        error: {
          code: 'S3_UPLOAD_FAILED',
          message: 'File queued for retry (S3 temporarily unavailable)',
          queued: true,
        },
      });
    }
  } catch (error) {
    logger.error('Error uploading file:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to save file metadata',
      },
    });
  }
};

/**
 * Get file by ID
 * GET /api/files/:id
 */
exports.getFileById = async (req, res) => {
  try {
    const { id } = req.params;

    const file = await File.findByPk(id);

    if (!file) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FILE_NOT_FOUND',
          message: 'File not found',
        },
      });
    }

    // Check access permissions (optional - implement based on requirements)
    // For now, allow authenticated users to access any file
    // TODO: Implement proper access control based on ownerType/ownerId

    // Generate pre-signed URL if file is in S3
    let url = null;
    if (file.s3Key) {
      url = await S3StorageService.getPresignedUrl(file.s3Key, DEFAULT_PRESIGNED_URL_EXPIRATION);
    } else if (file.localPath) {
      url = `/uploads/${file.localPath}`;
    }

    return res.json({
      success: true,
      data: {
        id: file.id,
        category: file.category,
        url,
        s3Key: file.s3Key,
        size: file.size,
        mimeType: file.mimeType,
        uploadedAt: file.createdAt,
        ownerType: file.ownerType,
        ownerId: file.ownerId,
        urlExpiresIn: file.s3Key ? DEFAULT_PRESIGNED_URL_EXPIRATION : null,
      },
    });
  } catch (error) {
    logger.error('Error fetching file:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to retrieve file',
      },
    });
  }
};

/**
 * List files with filters and pagination
 * GET /api/files?category=&ownerType=&ownerId=&page=&limit=
 */
exports.listFiles = async (req, res) => {
  try {
    const { category, ownerType, ownerId, page = 1, limit = 50 } = req.query;

    // Build filter
    const where = {};
    if (category) where.category = category;
    if (ownerType) where.ownerType = ownerType;
    if (ownerId) where.ownerId = parseInt(ownerId);

    // Pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows: files, count: total } = await File.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [['createdAt', 'DESC']],
    });

    // Generate pre-signed URLs for all files in batch
    const s3Files = files.filter((f) => f.s3Key);
    const s3Keys = s3Files.map((f) => f.s3Key);

    let presignedUrls = {};
    if (s3Keys.length > 0) {
      presignedUrls = await S3StorageService.getPresignedUrls(
        s3Keys,
        DEFAULT_PRESIGNED_URL_EXPIRATION
      );
    }

    return res.json({
      success: true,
      data: files.map((file) => ({
        id: file.id,
        category: file.category,
        s3Key: file.s3Key,
        url: file.s3Key ? presignedUrls[file.s3Key] : `/uploads/${file.localPath}`,
        size: file.size,
        mimeType: file.mimeType,
        uploadedAt: file.createdAt,
        ownerType: file.ownerType,
        ownerId: file.ownerId,
        urlExpiresIn: file.s3Key ? DEFAULT_PRESIGNED_URL_EXPIRATION : null,
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    logger.error('Error listing files:', error);
    return res.status(500).json({
      success: false,
      error: {
        code: 'DATABASE_ERROR',
        message: 'Failed to list files',
      },
    });
  }
};

/**
 * Get system file URL (e.g., Scene.glb for avatar)
 * GET /api/files/system/:filename
 */
exports.getSystemFile = async (req, res) => {
  try {
    const { filename } = req.params;

    // Find system file (ownerType='user', ownerId=0)
    const file = await File.findOne({
      where: {
        originalName: filename,
        ownerType: 'user',
        ownerId: 0,
      },
    });

    if (!file || !file.s3Key) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FILE_NOT_FOUND',
          message: `System file '${filename}' not found in S3`,
        },
      });
    }

    // Generate pre-signed URL
    const presignedUrl = await S3StorageService.getPresignedUrl(
      file.s3Key,
      DEFAULT_PRESIGNED_URL_EXPIRATION
    );

    res.json({
      success: true,
      data: {
        url: presignedUrl,
        filename: file.originalName,
        size: file.size,
        mimeType: file.mimeType,
        urlExpiresIn: DEFAULT_PRESIGNED_URL_EXPIRATION,
      },
    });
  } catch (error) {
    logger.error('Error getting system file:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Failed to get system file',
      },
    });
  }
};

/**
 * Get pre-signed URL for S3 file by s3Key
 * POST /api/files/presigned-url
 * Body: { s3Key: string, expiresIn?: number }
 */
exports.getPresignedUrl = async (req, res) => {
  try {
    const { s3Key, expiresIn = DEFAULT_PRESIGNED_URL_EXPIRATION } = req.body;

    if (!s3Key) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_S3_KEY',
          message: 's3Key is required',
        },
      });
    }

    // Verify file exists in database (optional security check)
    const file = await File.findOne({ where: { s3Key } });

    if (!file) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'FILE_NOT_FOUND',
          message: 'File not found',
        },
      });
    }

    // Generate pre-signed URL
    const presignedUrl = await S3StorageService.getPresignedUrl(s3Key, expiresIn);

    res.json({
      success: true,
      data: {
        url: presignedUrl,
        s3Key,
        expiresIn,
      },
    });
  } catch (error) {
    logger.error('Error generating pre-signed URL:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Failed to generate pre-signed URL',
      },
    });
  }
};

/**
 * Get pre-signed URLs for multiple S3 files
 * POST /api/files/presigned-urls
 * Body: { s3Keys: string[], expiresIn?: number }
 */
exports.getPresignedUrls = async (req, res) => {
  try {
    const { s3Keys, expiresIn = DEFAULT_PRESIGNED_URL_EXPIRATION } = req.body;

    if (!s3Keys || !Array.isArray(s3Keys) || s3Keys.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_S3_KEYS',
          message: 's3Keys array is required',
        },
      });
    }

    // Verify files exist in database (optional security check)
    const files = await File.findAll({
      where: { s3Key: { [Op.in]: s3Keys } },
    });

    const foundKeys = files.map((f) => f.s3Key);
    const missingKeys = s3Keys.filter((key) => !foundKeys.includes(key));

    if (missingKeys.length > 0) {
      logger.warn(`Some files not found in DB: ${missingKeys.join(', ')}`);
    }

    // Generate pre-signed URLs for all keys
    const urlsMap = await S3StorageService.getPresignedUrls(foundKeys, expiresIn);

    res.json({
      success: true,
      data: {
        urls: urlsMap,
        expiresIn,
        foundCount: foundKeys.length,
        requestedCount: s3Keys.length,
      },
    });
  } catch (error) {
    logger.error('Error generating pre-signed URLs:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'SERVER_ERROR',
        message: 'Failed to generate pre-signed URLs',
      },
    });
  }
};
