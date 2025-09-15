const { Comment, User, News, sequelize } = require('../models');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { success, successWithPagination } = require('../utils/responseHelper');

// Получение всех комментариев к новости
exports.getCommentsByNewsId = async (req, res, next) => {
  try {
    const { newsId } = req.params;
    
    // Проверка существования новости
    const news = await News.findByPk(newsId);
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }
    
    // Получение комментариев к новости
    const comments = await Comment.findAll({
      where: { 
        newsId,
        parentId: null // Получаем только комментарии верхнего уровня
      },
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    // Получаем все ответы на комментарии отдельно
    const replies = await Comment.findAll({
      where: { 
        newsId,
        parentId: { [Op.ne]: null } // Только ответы на комментарии
      },
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar']
        }
      ],
      order: [['createdAt', 'ASC']]
    });
    
    // Группируем ответы по parentId
    const repliesByParentId = {};
    replies.forEach(reply => {
      if (!repliesByParentId[reply.parentId]) {
        repliesByParentId[reply.parentId] = [];
      }
      repliesByParentId[reply.parentId].push(reply);
    });
    
    // Добавляем ответы к комментариям
    const commentsWithReplies = comments.map(comment => {
      const commentObj = comment.toJSON();
      commentObj.replies = repliesByParentId[comment.id] || [];
      return commentObj;
    });
    
    // Подсчитываем общее количество комментариев (основных + ответов)
    const totalCount = await Comment.count({
      where: { newsId }
    });
    
    return success(
      res,
      {
        comments: commentsWithReplies,
        totalCount
      },
      'Комментарии получены успешно'
    );
  } catch (error) {
    console.error('Ошибка при получении комментариев:', error);
    return next(ApiError.internal('Ошибка сервера при получении комментариев'));
  }
};

// Добавление комментария
exports.addComment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { newsId } = req.params;
    const { content, parentId } = req.body;
    
    // Проверка существования новости
    const news = await News.findByPk(newsId);
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }
    
    // Проверка существования родительского комментария, если есть
    if (parentId) {
      const parentComment = await Comment.findByPk(parentId);
      if (!parentComment) {
        return next(ApiError.notFound('Родительский комментарий не найден'));
      }
      
      // Проверка, что родительский комментарий относится к той же новости
      if (parentComment.newsId !== parseInt(newsId)) {
        return next(ApiError.badRequest('Родительский комментарий не относится к данной новости'));
      }
    }
    
    // Защита от дублирования: проверяем, не добавлял ли пользователь такой же комментарий недавно
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentDuplicate = await Comment.findOne({
      where: {
        newsId,
        userId,
        content: content.trim(),
        parentId: parentId || null,
        createdAt: {
          [Op.gte]: fiveMinutesAgo
        }
      }
    });
    
    if (recentDuplicate) {
      // Возвращаем существующий комментарий вместо создания дубликата
      const existingComment = await Comment.findByPk(recentDuplicate.id, {
        include: [
          {
            model: User,
            attributes: ['id', 'username', 'avatar']
          }
        ]
      });
      
      return success(res, existingComment, 'Комментарий уже существует');
    }
    
    // Создание комментария
    const comment = await Comment.create({
      newsId,
      userId,
      content: content.trim(),
      parentId: parentId || null
    });
    
    // Получение созданного комментария с информацией о пользователе
    const newComment = await Comment.findByPk(comment.id, {
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar']
        }
      ]
    });
    
    return success(res, newComment, 'Комментарий успешно создан');
  } catch (error) {
    console.error('Ошибка при создании комментария:', error);
    return next(ApiError.internal('Ошибка сервера при создании комментария'));
  }
};

// Редактирование комментария
exports.updateComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { content } = req.body;
    
    // Получение комментария
    const comment = await Comment.findByPk(id);
    
    if (!comment) {
      return next(ApiError.notFound('Комментарий не найден'));
    }
    
    // Проверка прав доступа (только автор может редактировать)
    if (comment.userId !== userId) {
      return next(ApiError.forbidden('У вас нет прав для редактирования этого комментария'));
    }
    
    // Обновление комментария
    await comment.update({ content });
    
    return success(res, comment, 'Комментарий успешно обновлен');
  } catch (error) {
    console.error('Ошибка при обновлении комментария:', error);
    return next(ApiError.internal('Ошибка сервера при обновлении комментария'));
  }
};

// Удаление комментария
exports.deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Получение комментария
    const comment = await Comment.findByPk(id);
    
    if (!comment) {
      return next(ApiError.notFound('Комментарий не найден'));
    }
    
    // Проверка прав доступа (только автор может удалять)
    const user = await User.findByPk(userId);
    if (comment.userId !== userId && user.role !== 'admin') {
      return next(ApiError.forbidden('У вас нет прав для удаления этого комментария'));
    }
    
    // Транзакция для удаления комментария и всех ответов на него
    await sequelize.transaction(async (t) => {
      // Удаление всех ответов на комментарий
      await Comment.destroy({
        where: { parentId: id },
        transaction: t
      });
      
      // Удаление самого комментария
      await comment.destroy({ transaction: t });
    });
    
    return success(res, null, 'Комментарий успешно удален');
  } catch (error) {
    console.error('Ошибка при удалении комментария:', error);
    return next(ApiError.internal('Ошибка сервера при удалении комментария'));
  }
};