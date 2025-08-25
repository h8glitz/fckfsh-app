const { News, NewsNoApprove, User, Brand, NewsLike, sequelize, NewsView } = require('../models');
const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { success, successWithPagination } = require('../utils/responseHelper');

// Получение всех одобренных новостей
exports.getAllNews = async (req, res, next) => {
  try {
    const { limit = 10, offset = 0, brandId } = req.query;
    const userId = req.user ? req.user.id : null;
    
    // Формирование условий поиска
    const where = {};
    if (brandId) where.brandId = brandId;
    
    // Атрибуты для выборки
    const attributes = {
      include: [
        [
          sequelize.literal(`(
            SELECT COUNT(*)
            FROM "Comments" AS "comments"
            WHERE
              "comments"."newsId" = "News"."id"
          )`),
          'commentsCount'
        ]
      ]
    };

    // Если пользователь авторизован, добавляем информацию о лайках
    if (userId) {
      attributes.include.push([
        sequelize.literal(`(
          SELECT COUNT(*)
          FROM "NewsLikes" AS "likes"
          WHERE
            "likes"."newsId" = "News"."id" AND
            "likes"."userId" = ${userId}
        ) > 0`),
        'liked'
      ]);
    }
    
    // Получение новостей с пагинацией
    const news = await News.findAndCountAll({
      where,
      attributes,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar']
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });
    
    return successWithPagination(res, {
      news: news.rows,
      total: news.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    }, 'Новости получены успешно');
  } catch (error) {
    console.error('Ошибка при получении новостей:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Получение новости по ID
exports.getNewsById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const news = await News.findByPk(id, {
      attributes: {
        include: [
          [
            sequelize.literal(`(
              SELECT COUNT(*)
              FROM "Comments" AS "comments"
              WHERE
                "comments"."newsId" = "News"."id"
            )`),
            'commentsCount'
          ]
        ]
      },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar']
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        }
      ]
    });
    
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }
    
    // Преобразуем объект новости для ответа
    const newsData = news.toJSON();
    
    // Проверяем и исправляем путь к изображению
    if (newsData.image && !newsData.image.startsWith('http')) {
      // Если путь к изображению не начинается с http, добавляем полный путь
      if (!newsData.image.startsWith('/')) {
        newsData.image = '/' + newsData.image;
      }
    }
    
    return success(res, newsData, 'Новость получена успешно');
  } catch (error) {
    console.error('Ошибка при получении новости:', error);
    return next(ApiError.internal('Ошибка сервера при получении новости'));
  }
};

// Добавление новости на модерацию
exports.createNews = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, content, brandId } = req.body;
    let imagePath = null;
    
    // Проверка прав на создание новостей от имени бренда
    if (brandId) {
      const isBrandMember = await sequelize.models.BrandMember.findOne({
        where: {
          userId,
          brandId,
          role: ['руководитель', 'креативный директор', 'менеджер', 'admin']
        }
      });
      
      if (!isBrandMember) {
        return next(ApiError.forbidden('У вас нет прав для создания новостей от имени этого бренда'));
      }
    }
    
    // Обработка загруженного изображения
    if (req.file) {
      // Путь должен соответствовать тому, как настроена раздача статики в server.js
      // app.use('/uploads', express.static('uploads'));
      // Файлы из uploadMiddleware сохраняются в 'uploads/news'
      imagePath = `/uploads/news/${req.file.filename}`;
    }
    
    // Создание новости на модерации
    const newsItem = await NewsNoApprove.create({
      title,
      content,
      image: imagePath,
      createdBy: userId,
      brandId: brandId || null,
      status: 'pending'
    });
    
    return success(res, newsItem, 'Новость отправлена на модерацию', 201);
  } catch (error) {
    console.error('Ошибка при создании новости:', error);
    return next(ApiError.internal('Ошибка сервера при создании новости'));
  }
};

// Модерация новости (только для админов)
exports.moderateNews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { approved, rejectionReason } = req.body;
    const userId = req.user.id;
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin') {
      return next(ApiError.forbidden('У вас нет прав для модерации новостей'));
    }
    
    // Поиск новости на модерации
    const newsItem = await NewsNoApprove.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
          required: false
        }
      ]
    });
    
    if (!newsItem) {
      return next(ApiError.notFound('Новость на модерации не найдена'));
    }
    
    // Обработка решения
    if (approved) {
      // Создание одобренной новости
      const approvedNews = await News.create({
        title: newsItem.title,
        content: newsItem.content,
        image: newsItem.image,
        createdBy: newsItem.createdBy || null, // Для новостей из Telegram, может быть null
        brandId: newsItem.brandId || null,
        source: newsItem.source || null,
        sourceUrl: newsItem.sourceUrl || null
      });
      
      // Обновление статуса новости на модерации
      await newsItem.update({
        status: 'approved',
        moderatedBy: userId,
        moderatedAt: new Date()
      });
      
      // TODO: Уведомление создателя об одобрении (если есть)
      
      return success(res, {
        news: approvedNews
      }, 'Новость успешно одобрена и опубликована');
    } else {
      // Отклонение новости
      await newsItem.update({
        status: 'rejected',
        rejectionReason: rejectionReason || 'Нарушение правил контента',
        moderatedBy: userId,
        moderatedAt: new Date()
      });
      
      // TODO: Уведомление создателя об отклонении (если есть)
      
      return success(res, {
        news: newsItem
      }, 'Новость отклонена');
    }
  } catch (error) {
    console.error('Ошибка при модерации новости:', error);
    return next(ApiError.internal('Ошибка сервера при модерации новости'));
  }
};

// Получение новостей на модерации (только для админов)
exports.getNewsForModeration = async (req, res, next) => {
  try {
    const { limit = 20, offset = 0, status = 'pending' } = req.query;
    const userId = req.user.id;
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin') {
      return next(ApiError.forbidden('У вас нет прав для просмотра новостей на модерации'));
    }
    
    // Получение новостей на модерации
    const news = await NewsNoApprove.findAndCountAll({
      where: { status },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
          required: false // Делаем связь необязательной
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo'],
          required: false // Делаем связь необязательной
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'ASC']]
    });
    
    return successWithPagination(res, {
      news: news.rows,
      totalCount: news.count,
      limit: parseInt(limit),
      offset: parseInt(offset)
    }, 'Новости на модерации получены успешно');
  } catch (error) {
    console.error('Ошибка при получении новостей на модерации:', error);
    return next(ApiError.internal('Ошибка сервера при получении новостей на модерации'));
  }
};

// Обновление новости (только для создателя или админа)
exports.updateNews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, image } = req.body;
    const userId = req.user.id;
    
    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (news.createdBy !== userId && user.role !== 'admin') {
      return next(ApiError.forbidden('У вас нет прав для обновления этой новости'));
    }
    
    // Обновление новости
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (image) updateData.image = image;
    
    await news.update(updateData);
    
    return success(res, { news }, 'Новость успешно обновлена');
  } catch (error) {
    console.error('Ошибка при обновлении новости:', error);
    return next(ApiError.internal('Ошибка сервера при обновлении новости'));
  }
};

// Удаление новости (только для создателя или админа)
exports.deleteNews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (news.createdBy !== userId && user.role !== 'admin') {
      return next(ApiError.forbidden('У вас нет прав для удаления этой новости'));
    }
    
    // Удаление новости
    await news.destroy();
    
    return success(res, null, 'Новость успешно удалена');
  } catch (error) {
    console.error('Ошибка при удалении новости:', error);
    return next(ApiError.internal('Ошибка сервера при удалении новости'));
  }
};

// Увеличение счетчика просмотров новости
exports.incrementViews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;
    const ipAddress = req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.socket.remoteAddress || 'unknown';
    
    // Получение новости
    const news = await News.findByPk(id);
    
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }

    // Проверяем, просматривал ли этот пользователь/IP новость в течение последнего часа
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000); // 1 час назад
    
    const existingView = await NewsView.findOne({
      where: {
        newsId: id,
        ...(userId ? { userId } : {}), // Если пользователь авторизован, добавляем userId
        ipAddress,
        viewedAt: {
          [Op.gt]: oneHourAgo // Просмотры после даты "час назад"
        }
      }
    });
    
    // Если не было просмотра за последний час, засчитываем новый
    if (!existingView) {
      // Создаем запись о просмотре
      await NewsView.create({
        newsId: id,
        userId,
        ipAddress,
        viewedAt: new Date()
      });
      
      // Увеличиваем счетчик просмотров
      news.views += 1;
      await news.save();
      
      return success(res, {
        views: news.views,
        isNewView: true
      }, 'Счетчик просмотров увеличен');
    } else {
      // Если просмотр уже был, возвращаем текущее количество просмотров без увеличения
      return success(res, {
        views: news.views,
        isNewView: false
      }, 'Просмотр уже засчитан в последний час');
    }
  } catch (error) {
    console.error('Ошибка при обновлении просмотров новости:', error);
    return next(ApiError.internal('Ошибка сервера при обновлении просмотров новости'));
  }
};

// Поставить/убрать лайк новости (с аутентификацией)
exports.toggleLikeNews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }
    
    // Проверка наличия лайка от пользователя
    const existingLike = await NewsLike.findOne({
      where: { newsId: id, userId }
    });
    
    // Начинаем транзакцию для согласованного обновления данных
    const t = await sequelize.transaction();
    
    try {
      if (existingLike) {
        // Если лайк уже стоит - убираем его
        await existingLike.destroy({ transaction: t });
        
        if (news.likes > 0) {
          // Уменьшаем счетчик лайков в новости
          news.likes -= 1;
          await news.save({ transaction: t });
        }
        
        await t.commit();
        
        return success(res, {
          likes: news.likes,
          liked: false
        }, 'Лайк удален');
      } else {
        // Если лайка нет - добавляем
        await NewsLike.create({
          newsId: id,
          userId
        }, { transaction: t });
        
        // Увеличиваем счетчик лайков в новости
        news.likes += 1;
        await news.save({ transaction: t });
        
        await t.commit();
        
        return success(res, {
          likes: news.likes,
          liked: true
        }, 'Лайк добавлен');
      }
    } catch (error) {
      // При ошибке откатываем транзакцию
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при обновлении лайков новости:', error);
    return next(ApiError.internal('Ошибка сервера при обновлении лайков новости'));
  }
};

// Проверка лайка пользователя
exports.checkUserLike = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    
    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return next(ApiError.notFound('Новость не найдена'));
    }
    
    // Проверка наличия лайка от пользователя
    const existingLike = await NewsLike.findOne({
      where: { newsId: id, userId }
    });
    
    return success(res, {
      liked: !!existingLike,
      likes: news.likes
    });
  } catch (error) {
    console.error('Ошибка при проверке лайка новости:', error);
    return next(ApiError.internal('Ошибка сервера при проверке лайка новости'));
  }
};

// ==================== Модерация новостей ====================

// Получение всех неподтвержденных новостей (только для модераторов)
exports.getAllNewsNoApprove = async (req, res, next) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    const newsNoApprove = await NewsNoApprove.findAndCountAll({
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar']
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return successWithPagination(res, newsNoApprove.rows, {
      total: newsNoApprove.count,
      totalPages: Math.ceil(newsNoApprove.count / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Ошибка при получении неподтвержденных новостей:', error);
    return next(ApiError.internal('Ошибка сервера при получении неподтвержденных новостей'));
  }
};

// Получение конкретной неподтвержденной новости по ID (только для модераторов)
exports.getNewsNoApproveById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const newsNoApprove = await NewsNoApprove.findByPk(id, {
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar']
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        }
      ]
    });

    if (!newsNoApprove) {
      return next(ApiError.notFound('Неподтвержденная новость не найдена'));
    }

    return success(res, newsNoApprove);
  } catch (error) {
    console.error('Ошибка при получении неподтвержденной новости:', error);
    return next(ApiError.internal('Ошибка сервера при получении неподтвержденной новости'));
  }
};

// Добавление новости в модерацию (для системы)
exports.submitNewsForApproval = async (req, res, next) => {
  try {
    const { title, content, source, sourceUrl, category, brandId, importanceLevel } = req.body;
    const createdBy = req.body.createdBy || null;
    let image = null;

    // Обработка загрузки изображения
    if (req.file) {
      image = `/news/images/${req.file.filename}`;
    }

    // Создание неподтвержденной новости
    const newsNoApprove = await NewsNoApprove.create({
      title,
      content,
      image,
      source,
      sourceUrl,
      category,
      brandId: brandId || null,
      importanceLevel: importanceLevel || 0,
      createdBy
    });

    return success(res, newsNoApprove, 'Новость успешно отправлена на модерацию');
  } catch (error) {
    console.error('Ошибка при отправке новости на модерацию:', error);
    return next(ApiError.internal('Ошибка сервера при отправке новости на модерацию'));
  }
};

// Одобрение новости модератором (только для модераторов)
exports.approveNews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { category } = req.body;

    // Проверка существования неподтвержденной новости
    const newsNoApprove = await NewsNoApprove.findByPk(id);
    if (!newsNoApprove) {
      return next(ApiError.notFound('Неподтвержденная новость не найдена'));
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Создание опубликованной новости на основе неподтвержденной
      const news = await News.create({
        title: newsNoApprove.title,
        content: newsNoApprove.content,
        image: newsNoApprove.image,
        category: category || newsNoApprove.category,
        brandId: newsNoApprove.brandId,
        createdBy: req.user.id, // модератор, который одобрил
        publicationDate: new Date()
      }, { transaction: t });

      // Удаление неподтвержденной новости
      await newsNoApprove.destroy({ transaction: t });

      // Подтверждение транзакции
      await t.commit();

      return success(res, news, 'Новость успешно одобрена и опубликована');
    } catch (error) {
      // Откат транзакции в случае ошибки
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при одобрении новости:', error);
    return next(ApiError.internal('Ошибка сервера при одобрении новости'));
  }
};

// Отклонение новости модератором (только для модераторов)
exports.rejectNews = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { moderationNote } = req.body;

    // Проверка существования неподтвержденной новости
    const newsNoApprove = await NewsNoApprove.findByPk(id);
    if (!newsNoApprove) {
      return next(ApiError.notFound('Неподтвержденная новость не найдена'));
    }

    // Удаление изображения, если оно есть
    if (newsNoApprove.image) {
      const imagePath = path.join(__dirname, '../uploads', newsNoApprove.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Удаление неподтвержденной новости
    await newsNoApprove.destroy();

    return success(res, { moderationNote }, 'Новость отклонена');
  } catch (error) {
    console.error('Ошибка при отклонении новости:', error);
    return next(ApiError.internal('Ошибка сервера при отклонении новости'));
  }
};

// Обновление новости на модерации (только для админов)
exports.updateNewsNoApprove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, brandId } = req.body;
    const userId = req.user.id;
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin') {
      return next(ApiError.forbidden('У вас нет прав для редактирования новостей на модерации'));
    }
    
    // Проверка существования новости на модерации
    const newsItem = await NewsNoApprove.findByPk(id);
    if (!newsItem) {
      return next(ApiError.notFound('Новость на модерации не найдена'));
    }
    
    // Подготовка данных для обновления
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (brandId !== undefined) updateData.brandId = brandId || null;
    
    // Обработка загруженного изображения
    if (req.file) {
      // Удаляем старое изображение, если оно есть и это не внешняя ссылка
      if (newsItem.image && !newsItem.image.startsWith('http') && fs.existsSync(path.join(__dirname, '..', newsItem.image))) {
        fs.unlinkSync(path.join(__dirname, '..', newsItem.image));
      }
      
      // Сохраняем новое изображение
      updateData.image = `/uploads/news/${req.file.filename}`;
    }
    
    // Обновление новости
    await newsItem.update(updateData);
    
    return success(res, newsItem, 'Новость на модерации успешно обновлена');
  } catch (error) {
    console.error('Ошибка при обновлении новости на модерации:', error);
    return next(ApiError.internal('Ошибка сервера при обновлении новости на модерации'));
  }
};