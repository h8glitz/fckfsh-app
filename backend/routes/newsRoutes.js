const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middlewares/authMiddleware');
const optionalAuthMiddleware = require('../middlewares/optionalAuthMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');
const deduplicateMiddleware = require('../middlewares/deduplicateMiddleware');

// Получение всех одобренных новостей
router.get('/', optionalAuthMiddleware, newsController.getAllNews);

// Получение новости по ID
router.get('/:id', optionalAuthMiddleware, newsController.getNewsById);

// Добавление новости на модерацию (требует аутентификацию)
router.post('/', authMiddleware, uploadMiddleware.single('image'), newsController.createNews);

// Обновление новости (требует аутентификацию)
router.put('/:id', authMiddleware, uploadMiddleware.single('image'), newsController.updateNews);

// Удаление новости (требует аутентификацию)
router.delete('/:id', authMiddleware, newsController.deleteNews);

// Модерация новостей (требует аутентификацию)
router.post('/moderate/:id', authMiddleware, newsController.moderateNews);

// Обновление новости на модерации (требует аутентификацию)
router.put('/moderation/:id', authMiddleware, uploadMiddleware.single('image'), newsController.updateNewsNoApprove);

// Получение новостей на модерацию (требует аутентификацию)
router.get('/moderation/pending', authMiddleware, newsController.getNewsForModeration);

// Увеличение счетчика просмотров новости
router.post('/:id/view', optionalAuthMiddleware, newsController.incrementViews);

// Поставить/убрать лайк новости (требует аутентификацию)
router.post('/:id/like', authMiddleware, deduplicateMiddleware, newsController.toggleLikeNews);

// Проверка лайка пользователя
router.get('/:id/like', authMiddleware, newsController.checkUserLike);

// Маршруты для комментариев
// Получение всех комментариев к новости
router.get('/:newsId/comments', commentController.getCommentsByNewsId);

// Добавление комментария (требует аутентификацию)
router.post('/:newsId/comments', authMiddleware, deduplicateMiddleware, commentController.addComment);

// Обновление комментария (требует аутентификацию)
router.put('/comments/:id', authMiddleware, commentController.updateComment);

// Удаление комментария (требует аутентификацию)
router.delete('/comments/:id', authMiddleware, commentController.deleteComment);

module.exports = router;