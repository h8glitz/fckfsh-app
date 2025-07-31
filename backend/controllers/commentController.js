const { Comment, User, News, sequelize } = require('../models');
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
      order: [['createdAt', 'DESC']] // Изменяем порядок сортировки ответов на DESC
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
    
    res.status(200).json({
      comments: commentsWithReplies,
      totalCount
    });
  } catch (error) {
    console.error('Ошибка при получении комментариев:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении комментариев' });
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
      return res.status(404).json({ message: 'Новость не найдена' });
    }
    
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
      
      return res.status(200).json(existingComment);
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
    
    res.status(201).json(newComment);
  } catch (error) {
    console.error('Ошибка при создании комментария:', error);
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
    console.error('Ошибка при обновлении комментария:', error);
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
        transaction: t
      });
      
      // Удаление самого комментария
      await comment.destroy({ transaction: t });
    });
    
    res.status(200).json({ message: 'Комментарий успешно удален' });
  } catch (error) {
    console.error('Ошибка при удалении комментария:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении комментария' });
  }
}; 