const express = require('express');
const router = express.Router();
const { brandNewsController, upload } = require('../controllers/brandNewsController');
const authMiddleware = require('../../shared/middlewares/authMiddleware');
const optionalAuthMiddleware = require('../../shared/middlewares/optionalAuthMiddleware');

// Публичные роуты
router.get('/approved', optionalAuthMiddleware, brandNewsController.getApprovedNews); // Получить все одобренные новости
router.get('/latest', optionalAuthMiddleware, brandNewsController.getLatestNews); // Получить последнюю новость
router.get('/brand/:brandId', optionalAuthMiddleware, brandNewsController.getBrandNews); // Получить новости конкретного бренда

// Просмотры и лайки
router.post('/:newsId/view', optionalAuthMiddleware, brandNewsController.incrementViews); // Увеличить счетчик просмотров
router.post('/:newsId/like', authMiddleware, brandNewsController.toggleLike); // Лайк новости
router.get('/:newsId/like', authMiddleware, brandNewsController.checkUserLike); // Проверить лайк

// Защищенные роуты (требуют авторизации)
router.post(
  '/create',
  authMiddleware,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'video', maxCount: 1 }
  ]),
  brandNewsController.createNews
);

// Административные роуты
router.get('/unapproved', authMiddleware, brandNewsController.getUnapprovedNews);
router.put('/approve/:newsId', authMiddleware, brandNewsController.approveNews);
router.delete('/reject/:newsId', authMiddleware, brandNewsController.rejectNews);

// Роуты для продвижения в общую ленту
router.get('/promoted', brandNewsController.getPromotedNews); // Получить продвинутые новости
router.put('/promote/:newsId', authMiddleware, brandNewsController.promoteNews); // Продвинуть новость
router.put('/unpromote/:newsId', authMiddleware, brandNewsController.unpromoteNews); // Убрать из общей ленты

module.exports = router;