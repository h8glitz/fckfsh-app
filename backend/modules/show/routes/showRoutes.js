const express = require('express');
const router = express.Router();
const { authMiddleware, validationMiddleware } = require('../../shared');
const { handleValidationErrors } = validationMiddleware;
const {
  getShows,
  startShow,
  getParticipation,
  completeStage,
  abandonShow,
} = require('../controllers/showController');
const {
  validateStartShow,
  validateParticipationId,
  validateCompleteStage,
  validateAbandonShow,
} = require('../validation/showValidation');

// ============================================================
// P0 SECURITY: Show endpoints with validation (T016)
// ============================================================

// Получить все доступные показы
router.get('/', authMiddleware, getShows);

// Начать участие в показе
router.post('/:showId/start', 
  authMiddleware, 
  validateStartShow, 
  handleValidationErrors, 
  startShow,
);

// Получить информацию о текущем участии
router.get('/participation/:participationId', 
  authMiddleware, 
  validateParticipationId, 
  handleValidationErrors, 
  getParticipation,
);

// Завершить этап
router.post('/participation/:participationId/complete', 
  authMiddleware, 
  validateCompleteStage, 
  handleValidationErrors, 
  completeStage,
);

// Покинуть показ
router.post('/participation/:participationId/abandon', 
  authMiddleware, 
  validateAbandonShow, 
  handleValidationErrors, 
  abandonShow,
);

module.exports = router;
