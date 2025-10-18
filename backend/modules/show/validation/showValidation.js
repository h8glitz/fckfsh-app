const { body, param } = require('express-validator');

// ============================================================
// P0 SECURITY: Show Validation Schemas (T011)
// ============================================================

/**
 * Validation for starting a show
 */
const validateStartShow = [
  param('showId')
    .isInt({ min: 1 }).withMessage('Show ID must be a positive integer'),
];

/**
 * Validation for participation ID
 */
const validateParticipationId = [
  param('participationId')
    .isInt({ min: 1 }).withMessage('Participation ID must be a positive integer'),
];

/**
 * Validation for completing a stage
 */
const validateCompleteStage = [
  param('participationId')
    .isInt({ min: 1 }).withMessage('Participation ID must be a positive integer'),
  
  body('stageId')
    .isInt({ min: 1 }).withMessage('Stage ID must be a positive integer'),
  
  body('timeSpent')
    .optional()
    .isInt({ min: 0, max: 3600 }).withMessage('Time spent must be between 0 and 3600 seconds'),
  
  body('score')
    .optional()
    .isInt({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100'),
];

/**
 * Validation for abandoning a show
 */
const validateAbandonShow = [
  param('participationId')
    .isInt({ min: 1 }).withMessage('Participation ID must be a positive integer'),
  
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Reason must not exceed 200 characters'),
];

module.exports = {
  validateStartShow,
  validateParticipationId,
  validateCompleteStage,
  validateAbandonShow,
};

