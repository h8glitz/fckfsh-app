const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');
const { requireAdmin, requireModerator, requireEditor } = require('../middlewares/roleMiddleware');
const itemController = require('../controllers/itemController');
const newsController = require('../controllers/newsController');
const adminShowController = require('../controllers/adminShowController');
const { getBotStatus, restartBot } = require('../utils/telegramBot');

// Админские маршруты для управления предметами (доступ: администратор, модератор)
router.get('/items', authMiddleware, requireModerator, itemController.getAllItems);

router.get('/items/:id', authMiddleware, requireModerator, itemController.getItemById);

router.post(
  '/items',
  authMiddleware,
  requireModerator,
  uploadMiddleware.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model3d', maxCount: 1 }
  ]),
  itemController.createItem
);

router.put(
  '/items/:id',
  authMiddleware,
  requireModerator,
  uploadMiddleware.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model3d', maxCount: 1 }
  ]),
  itemController.updateItem
);

router.delete('/items/:id', authMiddleware, requireModerator, itemController.deleteItem);

// Маршрут для выдачи предмета пользователю (только администратор)
router.post('/give-item', authMiddleware, requireAdmin, itemController.giveItemToUser);

// Админские маршруты для управления новостями (доступ: администратор, модератор, редактор)
router.get('/news', authMiddleware, requireEditor, newsController.getAllNews);

router.get('/news/:id', authMiddleware, requireEditor, newsController.getNewsById);

router.put(
  '/news/:id',
  authMiddleware,
  requireEditor,
  uploadMiddleware.single('image'),
  newsController.updateNews
);

router.delete('/news/:id', authMiddleware, requireEditor, newsController.deleteNews);

// Админские маршруты для управления показами (доступ: только администратор)
router.get('/shows', authMiddleware, requireAdmin, adminShowController.getAllShows);
router.post('/shows', authMiddleware, requireAdmin, adminShowController.createShow);
router.put('/shows/:showId', authMiddleware, requireAdmin, adminShowController.updateShow);
router.delete('/shows/:showId', authMiddleware, requireAdmin, adminShowController.deleteShow);
router.get('/shows/stats', authMiddleware, requireAdmin, adminShowController.getShowsStats);
router.get('/shows/participations', authMiddleware, requireAdmin, adminShowController.getParticipations);
router.put('/shows/participations/:participationId', authMiddleware, requireAdmin, adminShowController.forceCompleteParticipation);

// Маршруты для управления Telegram ботом (только администратор)
router.get('/bot/status', authMiddleware, requireAdmin, (req, res) => {
  try {
    const status = getBotStatus();
    res.json({
      success: true,
      status: {
        isRunning: status.isRunning,
        isRestarting: status.isRestarting,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Ошибка при получении статуса бота:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при получении статуса бота'
    });
  }
});

router.post('/bot/restart', authMiddleware, requireAdmin, (req, res) => {
  try {
    restartBot();
    res.json({
      success: true,
      message: 'Команда перезапуска бота отправлена'
    });
  } catch (error) {
    console.error('Ошибка при перезапуске бота:', error);
    res.status(500).json({
      success: false,
      message: 'Ошибка при перезапуске бота'
    });
  }
});

module.exports = router;