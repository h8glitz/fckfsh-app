const { body, param } = require('express-validator');

// ============================================================
// P0 SECURITY: File Storage Validation Schemas (T012)
// ============================================================

/**
 * Validation for file upload
 * Note: File itself is validated by multer middleware
 */
const validateFileUpload = [
  body('category')
    .optional()
    .isIn(['avatar', 'brand', 'show', 'item', 'scene', 'other'])
    .withMessage('Invalid file category'),
  
  body('isPublic')
    .optional()
    .isBoolean().withMessage('isPublic must be a boolean'),
  
  body('metadata')
    .optional()
    .isObject().withMessage('Metadata must be an object'),
];

/**
 * Validation for presigned URL request (single file)
 */
const validatePresignedUrl = [
  body('key')
    .trim()
    .notEmpty().withMessage('File key is required')
    .isLength({ min: 1, max: 500 }).withMessage('File key must be 1-500 characters')
    .matches(/^[a-zA-Z0-9\-_./]+$/).withMessage('File key contains invalid characters'),
  
  body('expiresIn')
    .optional()
    .isInt({ min: 60, max: 604800 }).withMessage('expiresIn must be between 60 and 604800 seconds (7 days)'),
];

/**
 * Validation for presigned URLs request (multiple files)
 */
const validatePresignedUrls = [
  body('keys')
    .isArray({ min: 1, max: 50 }).withMessage('Keys must be an array with 1-50 items'),
  
  body('keys.*')
    .trim()
    .notEmpty().withMessage('Each file key is required')
    .isLength({ min: 1, max: 500 }).withMessage('Each file key must be 1-500 characters')
    .matches(/^[a-zA-Z0-9\-_./]+$/).withMessage('File key contains invalid characters'),
  
  body('expiresIn')
    .optional()
    .isInt({ min: 60, max: 604800 }).withMessage('expiresIn must be between 60 and 604800 seconds (7 days)'),
];

/**
 * Validation for file ID parameter
 */
const validateFileId = [
  param('id')
    .isInt({ min: 1 }).withMessage('File ID must be a positive integer'),
];

/**
 * Validation for system filename
 */
const validateSystemFilename = [
  param('filename')
    .trim()
    .notEmpty().withMessage('Filename is required')
    .matches(/^[a-zA-Z0-9\-_.]+$/).withMessage('Filename contains invalid characters')
    .isLength({ min: 1, max: 100 }).withMessage('Filename must be 1-100 characters'),
];

/**
 * Validation for file list filters
 */
const validateFileListFilters = [
  body('category')
    .optional()
    .isIn(['avatar', 'brand', 'show', 'item', 'scene', 'other'])
    .withMessage('Invalid file category'),
  
  body('isPublic')
    .optional()
    .isBoolean().withMessage('isPublic must be a boolean'),
  
  body('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  
  body('offset')
    .optional()
    .isInt({ min: 0 }).withMessage('Offset must be a non-negative integer'),
];

module.exports = {
  validateFileUpload,
  validatePresignedUrl,
  validatePresignedUrls,
  validateFileId,
  validateSystemFilename,
  validateFileListFilters,
};

