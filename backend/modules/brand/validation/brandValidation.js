const { body, param } = require('express-validator');

// ============================================================
// P0 SECURITY: Brand Validation Schemas (T009)
// ============================================================

/**
 * Validation for brand creation
 */
const validateCreateBrand = [
  body('name')
    .trim()
    .notEmpty().withMessage('Brand name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Brand name must be 2-100 characters')
    .matches(/^[a-zA-Z0-9\s\-_.&]+$/).withMessage('Brand name contains invalid characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description must not exceed 500 characters'),
  
  body('website')
    .optional()
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Website must be a valid URL'),
  
  body('isPublic')
    .optional()
    .isBoolean().withMessage('isPublic must be a boolean'),
  
  body('maxMembers')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('maxMembers must be between 1 and 100'),
];

/**
 * Validation for brand update
 */
const validateUpdateBrand = [
  param('id')
    .isInt({ min: 1 }).withMessage('Brand ID must be a positive integer'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Brand name must be 2-100 characters')
    .matches(/^[a-zA-Z0-9\s\-_.&]+$/).withMessage('Brand name contains invalid characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description must not exceed 500 characters'),
  
  body('website')
    .optional()
    .trim()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Website must be a valid URL'),
  
  body('isPublic')
    .optional()
    .isBoolean().withMessage('isPublic must be a boolean'),
  
  body('maxMembers')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('maxMembers must be between 1 and 100'),
];

/**
 * Validation for brand invite
 */
const validateInviteUser = [
  body('brandId')
    .isInt({ min: 1 }).withMessage('Brand ID must be a positive integer'),
  
  body('userId')
    .isInt({ min: 1 }).withMessage('User ID must be a positive integer'),
  
  body('role')
    .optional()
    .isIn(['member', 'moderator', 'admin']).withMessage('Invalid role'),
];

/**
 * Validation for join brand request
 */
const validateJoinRequest = [
  body('brandId')
    .isInt({ min: 1 }).withMessage('Brand ID must be a positive integer'),
  
  body('message')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Message must not exceed 300 characters'),
];

/**
 * Validation for member role change
 */
const validateChangeMemberRole = [
  param('memberId')
    .isInt({ min: 1 }).withMessage('Member ID must be a positive integer'),
  
  body('role')
    .isIn(['member', 'moderator', 'admin']).withMessage('Role must be member, moderator, or admin'),
];

/**
 * Validation for brand ID parameter
 */
const validateBrandId = [
  param('id')
    .isInt({ min: 1 }).withMessage('Brand ID must be a positive integer'),
];

/**
 * Validation for invite ID parameter
 */
const validateInviteId = [
  param('inviteId')
    .isInt({ min: 1 }).withMessage('Invite ID must be a positive integer'),
];

module.exports = {
  validateCreateBrand,
  validateUpdateBrand,
  validateInviteUser,
  validateJoinRequest,
  validateChangeMemberRole,
  validateBrandId,
  validateInviteId,
};

