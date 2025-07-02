const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');
const itemController = require('../controllers/itemController');
const newsController = require('../controllers/newsController');
const adminShowController = require('../controllers/adminShowController');

// Middleware для проверки админских прав
const adminCheck = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: 'Доступ запрещён: недостаточно прав администратора' });
  }
  next();
};

// Админские маршруты для управления предметами
router.get('/items', authMiddleware, adminCheck, itemController.getAllItems);

router.get('/items/:id', authMiddleware, adminCheck, itemController.getItemById);

router.post(
  '/items',
  authMiddleware,
  adminCheck,
  uploadMiddleware.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model3d', maxCount: 1 }
  ]),
  itemController.createItem
);

router.put(
  '/items/:id',
  authMiddleware,
  adminCheck,
  uploadMiddleware.fields([
    { name: 'image', maxCount: 1 },
    { name: 'model3d', maxCount: 1 }
  ]),
  itemController.updateItem
);

router.delete('/items/:id', authMiddleware, adminCheck, itemController.deleteItem);

// Маршрут для выдачи предмета пользователю
router.post('/give-item', authMiddleware, adminCheck, itemController.giveItemToUser);

// Админские маршруты для управления новостями
router.get('/news', authMiddleware, adminCheck, newsController.getAllNews);

router.get('/news/:id', authMiddleware, adminCheck, newsController.getNewsById);

router.put(
  '/news/:id',
  authMiddleware,
  adminCheck,
  uploadMiddleware.single('image'),
  newsController.updateNews
);

router.delete('/news/:id', authMiddleware, adminCheck, newsController.deleteNews);

// Админские маршруты для управления показами
router.get('/shows', authMiddleware, adminCheck, adminShowController.getAllShows);
router.post('/shows', authMiddleware, adminCheck, adminShowController.createShow);
router.put('/shows/:showId', authMiddleware, adminCheck, adminShowController.updateShow);
router.delete('/shows/:showId', authMiddleware, adminCheck, adminShowController.deleteShow);
router.get('/shows/stats', authMiddleware, adminCheck, adminShowController.getShowsStats);
router.get('/shows/participations', authMiddleware, adminCheck, adminShowController.getParticipations);
router.put('/shows/participations/:participationId', authMiddleware, adminCheck, adminShowController.forceCompleteParticipation);

module.exports = router;