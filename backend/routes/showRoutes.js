const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../modules/shared');
const {
  getShows,
  startShow,
  getParticipation,
  completeStage,
  abandonShow
} = require('../controllers/showController');

// Получить все доступные показы
router.get('/', authMiddleware, getShows);

// Начать участие в показе
router.post('/:showId/start', authMiddleware, startShow);

// Получить информацию о текущем участии
router.get('/participation/:participationId', authMiddleware, getParticipation);

// Завершить этап
router.post('/participation/:participationId/complete', authMiddleware, completeStage);

// Покинуть показ
router.post('/participation/:participationId/abandon', authMiddleware, abandonShow);

module.exports = router;