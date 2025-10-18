const { Comment, User, News, sequelize } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'news' });
const { Op } = require('sequelize');

// Получение всех комментариев к новости
exports.getCommentsByNewsId = async (req, res) => {
  try {
    const { newsId } = req.params;
    
    // Проверка существования новости
    const news = await News.findByPk(newsId);
    if (!news) {
      return res.status(404).json({ message: 'Новость не найдена' });
    }
    
    // Получаем ВСЕ комментарии к новости
    const allComments = await Comment.findAll({
      where: { newsId },
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar'],
        },
      ],
      order: [['createdAt', 'ASC']],
    });
    
    // Преобразуем в JSON
    const commentsJson = allComments.map(c => c.toJSON());
    
    // Рекурсивная функция для построения дерева комментариев
    const buildCommentTree = (parentId = null) => {
      return commentsJson
        .filter(comment => comment.parentId === parentId)
        .map(comment => ({
          ...comment,
          replies: buildCommentTree(comment.id),
        }));
    };
    
    // Строим дерево начиная с комментариев верхнего уровня
    const commentsWithReplies = buildCommentTree(null);
    
    // Сортируем топ-уровневые комментарии по дате (DESC - новые сверху)
    commentsWithReplies.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Подсчитываем общее количество комментариев
    const totalCount = allComments.length;
    
    logger.info(`[commentController] Returning ${commentsWithReplies.length} top-level comments with ${totalCount} total comments`);
    
    res.status(200).json({
      comments: commentsWithReplies,
      totalCount,
    });
  } catch (error) {
    logger.error('Ошибка при получении комментариев:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении комментариев' });
  }
};

// Добавление комментария
exports.addComment = async (req, res) => {
  logger.info('[commentController] addComment called with:', {
    userId: req.user?.id,
    newsId: req.params.newsId,
    content: req.body.content,
    parentId: req.body.parentId,
    timestamp: new Date().toISOString(),
  });
  
  try {
    const userId = req.user.id;
    const { newsId } = req.params;
    const { content, parentId } = req.body;
    
    logger.info('[commentController] Checking if news exists...');
    // Проверка существования новости
    const news = await News.findByPk(newsId);
    if (!news) {
      logger.info('[commentController] News not found');
      return res.status(404).json({ message: 'Новость не найдена' });
    }
    logger.info('[commentController] News found');
    
    // Проверка существования родительского комментария, если есть
    if (parentId) {
      const parentComment = await Comment.findByPk(parentId);
      if (!parentComment) {
        return res.status(404).json({ message: 'Родительский комментарий не найден' });
      }
      
      // Проверка, что родительский комментарий относится к той же новости
      if (parentComment.newsId !== parseInt(newsId)) {
        return res.status(400).json({ message: 'Родительский комментарий не относится к данной новости' });
      }
    }
    
    logger.info('[commentController] Creating comment...');
    
    // Создание комментария
    // Дубликаты предотвращаются deduplicateMiddleware
    const comment = await Comment.create({
      newsId,
      userId,
      content: content.trim(),
      parentId: parentId || null,
    });
    
    logger.info('[commentController] Comment created with ID:', comment.id);
    
    // Получение созданного комментария с информацией о пользователе
    const newComment = await Comment.findByPk(comment.id, {
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar'],
        },
      ],
    });
    
    // Преобразуем в JSON и добавляем пустой массив replies
    const commentJson = newComment.toJSON();
    commentJson.replies = []; // Для новых комментариев replies пустой
    
    logger.info('[commentController] Returning new comment:', commentJson);
    res.status(201).json(commentJson);
  } catch (error) {
    logger.error('Ошибка при создании комментария:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании комментария' });
  }
};

// Редактирование комментария
exports.updateComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { content } = req.body;
    
    // Получение комментария
    const comment = await Comment.findByPk(id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Комментарий не найден' });
    }
    
    // Проверка прав доступа (только автор может редактировать)
    if (comment.userId !== userId) {
      return res.status(403).json({ message: 'У вас нет прав для редактирования этого комментария' });
    }
    
    // Обновление комментария
    await comment.update({ content });
    
    res.status(200).json({ message: 'Комментарий успешно обновлен', comment });
  } catch (error) {
    logger.error('Ошибка при обновлении комментария:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении комментария' });
  }
};

// Удаление комментария
exports.deleteComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Получение комментария
    const comment = await Comment.findByPk(id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Комментарий не найден' });
    }
    
    // Проверка прав доступа (только автор может удалять)
    const user = await User.findByPk(userId);
    if (comment.userId !== userId && user.role !== 'admin') {
      return res.status(403).json({ message: 'У вас нет прав для удаления этого комментария' });
    }
    
    // Транзакция для удаления комментария и всех ответов на него
    await sequelize.transaction(async (t) => {
      // Удаление всех ответов на комментарий
      await Comment.destroy({
        where: { parentId: id },
        transaction: t,
      });
      
      // Удаление самого комментария
      await comment.destroy({ transaction: t });
    });
    
    res.status(200).json({ message: 'Комментарий успешно удален' });
  } catch (error) {
    logger.error('Ошибка при удалении комментария:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении комментария' });
  }
}; 
