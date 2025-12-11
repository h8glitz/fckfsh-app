const express = require('express');
const router = express.Router();
const { brandNewsController, upload } = require('../modules/brand/controllers/brandNewsController');
const authMiddleware = require('../modules/shared/middlewares/authMiddleware');
const optionalAuthMiddleware = require('../modules/shared/middlewares/optionalAuthMiddleware');

// Публичные роуты (без авторизации или с опциональной)
// Получить все одобренные новости (лента новостей)
router.get('/feed', optionalAuthMiddleware, brandNewsController.getApprovedNews);

// Получить последнюю новость (для главной страницы)
router.get('/latest', optionalAuthMiddleware, brandNewsController.getLatestNews);

// Получить новости конкретного бренда
router.get('/brand/:brandId', optionalAuthMiddleware, brandNewsController.getBrandNews);

// Увеличить счетчик просмотров (публичный)
router.post('/:newsId/view', optionalAuthMiddleware, brandNewsController.incrementViews);

// Роуты требующие авторизации
// Лайк новости
router.post('/:newsId/like', authMiddleware, brandNewsController.toggleLike);
router.get('/:newsId/like', authMiddleware, brandNewsController.checkUserLike);

// Получить неодобренные новости (для модерации, только админы)
router.get('/unapproved', authMiddleware, brandNewsController.getUnapprovedNews);

// Создать новость (с загрузкой файлов)
router.post(
  '/',
  authMiddleware,
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'video', maxCount: 1 },
  ]),
  brandNewsController.createNews
);

// Одобрить новость (только админы)
router.post('/:newsId/approve', authMiddleware, brandNewsController.approveNews);

// Отклонить новость (только админы)
router.delete('/:newsId/reject', authMiddleware, brandNewsController.rejectNews);

module.exports = router;