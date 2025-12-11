const {
  News,
  NewsNoApprove,
  User,
  Brand,
  NewsLike,
  sequelize,
  NewsView,
  File,
  BrandNews,
} = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'news' });
const fs = require('fs');
const path = require('path');
const { Op } = require('sequelize');
const S3StorageService = require('../../file-storage/services/S3StorageService');

/**
 * Helper: Convert S3 key to presigned URL
 */
async function getPresignedImageUrl(imagePath) {
  if (!imagePath) return null;

  // If already a full URL, return as-is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // If it's an S3 key (e.g., "news/images/abc.jpg"), generate presigned URL
  if (imagePath.startsWith('news/') || imagePath.startsWith('brands/') || imagePath.startsWith('items/') || imagePath.startsWith('logos/')) {
    try {
      return await S3StorageService.getPresignedUrl(imagePath, 3600); // 1 hour
    } catch (error) {
      logger.error(`Failed to get presigned URL for ${imagePath}:`, error.message);
      return null;
    }
  }

  // Legacy: local path (starts with / or uploads/)
  return imagePath;
}

/**
 * Helper: Add presigned URLs to news items
 */
async function addPresignedUrlsToNews(newsItems) {
  const items = Array.isArray(newsItems) ? newsItems : [newsItems];

  for (const item of items) {
    // Handle main image
    if (item.image) {
      item.imageUrl = await getPresignedImageUrl(item.image);
    }

    // Handle brand logo (uppercase Brand - for News table)
    if (item.Brand?.logo) {
      item.Brand.logoUrl = await getPresignedImageUrl(item.Brand.logo);
    }

    // Handle brand logo (lowercase brand - for BrandNews)
    if (item.brand?.logo) {
      item.brand.logoUrl = await getPresignedImageUrl(item.brand.logo);
    }

    // For Sequelize models, also update dataValues
    if (item.dataValues) {
      if (item.dataValues.image) {
        item.dataValues.imageUrl = item.imageUrl;
      }
      if (item.dataValues.Brand?.logo) {
        item.dataValues.Brand.logoUrl = item.Brand.logoUrl;
      }
      if (item.dataValues.brand?.logo) {
        item.dataValues.brand.logoUrl = item.brand.logoUrl;
      }
    }
  }

  return Array.isArray(newsItems) ? items : items[0];
}

/**
 * Helper: Upload news image to S3
 */
async function uploadNewsImageToS3(fileBuffer, originalName, newsId) {
  const mimeType = require('mime-types').lookup(originalName) || 'image/jpeg';

  const { s3Key, size } = await S3StorageService.upload(fileBuffer, {
    category: 'news',
    fileName: originalName,
    mimeType,
  });

  await File.create({
    category: 'news',
    originalName,
    storedName: s3Key.split('/').pop(),
    mimeType,
    size,
    s3Key,
    s3Url: null, // No public URL for private buckets
    migratedAt: new Date(),
    s3Verified: true,
    ownerType: 'news',
    ownerId: newsId,
  });

  return s3Key;
}

// Получение всех одобренных новостей (включая продвинутые новости брендов)
exports.getAllNews = async (req, res) => {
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
          'commentsCount',
        ],
      ],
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
        'liked',
      ]);
    }

    // Получение обычных новостей с пагинацией
    const news = await News.findAndCountAll({
      where,
      attributes,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo'],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    // Получение продвинутых новостей брендов
    const promotedBrandNews = await BrandNews.findAll({
      where: {
        isApproved: true,
        isPromoted: true,
      },
      include: [
        {
          model: Brand,
          as: 'brand',
          attributes: ['id', 'name', 'logo', 'membersCount'],
        },
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
        },
      ],
      order: [['promotedAt', 'DESC']],
      limit: Math.ceil(parseInt(limit) / 2), // Примерно половина от лимита
    });

    // Преобразуем BrandNews в формат News для единообразия
    const transformedBrandNews = promotedBrandNews.map(item => {
      const brandNewsData = item.toJSON();
      const likedBy = brandNewsData.likedBy || [];
      return {
        ...brandNewsData,
        source: 'brand', // Маркер что это новость от бренда
        Brand: brandNewsData.brand, // Для совместимости с addPresignedUrlsToNews
        brand: brandNewsData.brand, // Также оставляем lowercase для фронтенда
        image: brandNewsData.imageUrl, // Преобразуем imageUrl в image
        commentsCount: brandNewsData.comments || 0,
        creator: brandNewsData.creator, // Сохраняем автора
        viewCount: brandNewsData.views || 0,
        likeCount: brandNewsData.likes || 0,
        commentCount: brandNewsData.comments || 0,
        liked: userId ? likedBy.includes(userId) : false, // Добавляем статус лайка
      };
    });

    // Объединяем обычные новости и продвинутые новости брендов
    const allNews = [...news.rows, ...transformedBrandNews]
      .sort((a, b) => {
        const dateA = a.promotedAt || a.createdAt;
        const dateB = b.promotedAt || b.createdAt;
        return new Date(dateB) - new Date(dateA);
      })
      .slice(0, parseInt(limit)); // Обрезаем до нужного лимита

    // Debug BEFORE processing
    const firstBrandNewsBefore = allNews.find(n => n.source === 'brand');
    if (firstBrandNewsBefore) {
      logger.info('BEFORE addPresignedUrlsToNews:', {
        id: firstBrandNewsBefore.id,
        source: firstBrandNewsBefore.source,
        hasBrand: !!firstBrandNewsBefore.brand,
        brandLogo: firstBrandNewsBefore.brand?.logo,
        isPlainObject: typeof firstBrandNewsBefore === 'object' && !firstBrandNewsBefore.toJSON,
      });
    }

    // Add presigned URLs for S3 images
    await addPresignedUrlsToNews(allNews);

    // Debug AFTER processing
    const firstBrandNewsAfter = allNews.find(n => n.source === 'brand');
    if (firstBrandNewsAfter) {
      logger.info('AFTER addPresignedUrlsToNews:', {
        id: firstBrandNewsAfter.id,
        source: firstBrandNewsAfter.source,
        hasBrand: !!firstBrandNewsAfter.brand,
        brandLogo: firstBrandNewsAfter.brand?.logo,
        brandLogoUrl: firstBrandNewsAfter.brand?.logoUrl,
      });
    }

    res.status(200).json({
      news: allNews,
      totalCount: news.count + promotedBrandNews.length,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    logger.error('Ошибка при получении новостей:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении новостей' });
  }
};

// Получение новости по ID
exports.getNewsById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; // Получаем ID пользователя из optionalAuthMiddleware

    // Формируем атрибуты запроса
    const attributes = {
      include: [
        [
          sequelize.literal(`(
            SELECT COUNT(*)
            FROM "Comments" AS "comments"
            WHERE
              "comments"."newsId" = "News"."id"
          )`),
          'commentsCount',
        ],
      ],
    };

    // Если пользователь авторизован, добавляем проверку лайка
    if (userId) {
      attributes.include.push([
        sequelize.literal(`(
          SELECT COUNT(*) > 0
          FROM "NewsLikes" AS "likes"
          WHERE
            "likes"."newsId" = "News"."id" AND
            "likes"."userId" = ${userId}
        )`),
        'liked',
      ]);
    }

    const news = await News.findByPk(id, {
      attributes,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo'],
        },
      ],
    });

    if (!news) {
      return res.status(404).json({ message: 'Новость не найдена' });
    }

    // Преобразуем объект новости для ответа
    const newsData = news.toJSON();

    // Generate presigned URL for S3 image
    if (newsData.image) {
      newsData.imageUrl = await getPresignedImageUrl(newsData.image);
    }

    // Handle brand logo
    if (newsData.Brand?.logo) {
      newsData.Brand.logoUrl = await getPresignedImageUrl(newsData.Brand.logo);
    }

    logger.info(
      `[getNewsById] News ${id} - userId: ${userId}, liked: ${newsData.liked}, likes: ${newsData.likes}`
    );

    res.status(200).json(newsData);
  } catch (error) {
    logger.error('Ошибка при получении новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении новости' });
  }
};

// Добавление новости на модерацию
exports.createNews = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, content, brandId } = req.body;
    const imagePath = null;

    // Проверка прав на создание новостей от имени бренда
    if (brandId) {
      const isBrandMember = await sequelize.models.BrandMember.findOne({
        where: {
          userId,
          brandId,
          role: ['руководитель', 'креативный директор', 'менеджер', 'admin'],
        },
      });

      if (!isBrandMember) {
        return res
          .status(403)
          .json({ message: 'У вас нет прав для создания новостей от имени этого бренда' });
      }
    }

    // Создание новости на модерации (image will be uploaded after)
    const newsItem = await NewsNoApprove.create({
      title,
      content,
      image: null,
      createdBy: userId,
      brandId: brandId || null,
      status: 'pending',
    });

    // Upload image to S3 if provided
    if (req.file) {
      await uploadNewsImageToS3(req.file.buffer, req.file.originalname, newsItem.id);
      // Note: image URL is now stored in File table, accessed via news.imageFile association
    }

    res.status(201).json({
      message: 'Новость отправлена на модерацию',
      news: newsItem,
    });
  } catch (error) {
    logger.error('Ошибка при создании новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании новости' });
  }
};

// Модерация новости (только для админов)
exports.moderateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved, rejectionReason } = req.body;
    const userId = req.user.id;

    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'У вас нет прав для модерации новостей' });
    }

    // Поиск новости на модерации
    const newsItem = await NewsNoApprove.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
          required: false,
        },
      ],
    });

    if (!newsItem) {
      return res.status(404).json({ message: 'Новость на модерации не найдена' });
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
        sourceUrl: newsItem.sourceUrl || null,
      });

      // Обновление статуса новости на модерации
      await newsItem.update({
        status: 'approved',
        moderatedBy: userId,
        moderatedAt: new Date(),
      });

      // TODO: Уведомление создателя об одобрении (если есть)

      res.status(200).json({
        message: 'Новость успешно одобрена и опубликована',
        news: approvedNews,
      });
    } else {
      // Отклонение новости
      await newsItem.update({
        status: 'rejected',
        rejectionReason: rejectionReason || 'Нарушение правил контента',
        moderatedBy: userId,
        moderatedAt: new Date(),
      });

      // TODO: Уведомление создателя об отклонении (если есть)

      res.status(200).json({
        message: 'Новость отклонена',
        news: newsItem,
      });
    }
  } catch (error) {
    logger.error('Ошибка при модерации новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при модерации новости', error: error.message });
  }
};

// Получение новостей на модерации (только для админов)
exports.getNewsForModeration = async (req, res) => {
  try {
    const { limit = 20, offset = 0, status = 'pending' } = req.query;
    const userId = req.user.id;

    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin') {
      return res
        .status(403)
        .json({ message: 'У вас нет прав для просмотра новостей на модерации' });
    }

    // Получение новостей на модерации
    const news = await NewsNoApprove.findAndCountAll({
      where: { status },
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'username', 'avatar'],
          required: false, // Делаем связь необязательной
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo'],
          required: false, // Делаем связь необязательной
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'ASC']],
    });

    res.status(200).json({
      news: news.rows,
      totalCount: news.count,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    logger.error('Ошибка при получении новостей на модерации:', error);
    res
      .status(500)
      .json({
        message: 'Ошибка сервера при получении новостей на модерации',
        error: error.message,
      });
  }
};

// Обновление новости (только для создателя или админа)
exports.updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, image } = req.body;
    const userId = req.user.id;

    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return res.status(404).json({ message: 'Новость не найдена' });
    }

    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (news.createdBy !== userId && user.role !== 'admin') {
      return res.status(403).json({ message: 'У вас нет прав для обновления этой новости' });
    }

    // Обновление новости
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (image) updateData.image = image;

    await news.update(updateData);

    res.status(200).json({
      message: 'Новость успешно обновлена',
      news,
    });
  } catch (error) {
    logger.error('Ошибка при обновлении новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении новости' });
  }
};

// Удаление новости (только для создателя или админа)
exports.deleteNews = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return res.status(404).json({ message: 'Новость не найдена' });
    }

    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (news.createdBy !== userId && user.role !== 'admin') {
      return res.status(403).json({ message: 'У вас нет прав для удаления этой новости' });
    }

    // Удаление новости
    await news.destroy();

    res.status(200).json({
      message: 'Новость успешно удалена',
    });
  } catch (error) {
    logger.error('Ошибка при удалении новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении новости' });
  }
};

// Увеличение счетчика просмотров новости
exports.incrementViews = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.id : null;
    const ipAddress =
      req.ip ||
      req.headers['x-forwarded-for'] ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      'unknown';

    // Получение новости
    const news = await News.findByPk(id);

    if (!news) {
      return res.status(404).json({ message: 'Новость не найдена' });
    }

    // Проверяем, просматривал ли этот пользователь/IP новость в течение последнего часа
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000); // 1 час назад

    const existingView = await NewsView.findOne({
      where: {
        newsId: id,
        ...(userId ? { userId } : {}), // Если пользователь авторизован, добавляем userId
        ipAddress,
        viewedAt: {
          [Op.gt]: oneHourAgo, // Просмотры после даты "час назад"
        },
      },
    });

    // Если не было просмотра за последний час, засчитываем новый
    if (!existingView) {
      // Создаем запись о просмотре
      await NewsView.create({
        newsId: id,
        userId,
        ipAddress,
        viewedAt: new Date(),
      });

      // Увеличиваем счетчик просмотров
      news.views += 1;
      await news.save();

      res.status(200).json({
        message: 'Счетчик просмотров увеличен',
        views: news.views,
        isNewView: true,
      });
    } else {
      // Если просмотр уже был, возвращаем текущее количество просмотров без увеличения
      res.status(200).json({
        message: 'Просмотр уже засчитан в последний час',
        views: news.views,
        isNewView: false,
      });
    }
  } catch (error) {
    logger.error('Ошибка при обновлении просмотров новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении просмотров новости' });
  }
};

// Поставить/убрать лайк новости (с аутентификацией)
exports.toggleLikeNews = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return res.status(404).json({ message: 'Новость не найдена' });
    }

    // Проверка наличия лайка от пользователя
    const existingLike = await NewsLike.findOne({
      where: { newsId: id, userId },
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

        res.status(200).json({
          message: 'Лайк удален',
          likes: news.likes,
          liked: false,
        });
      } else {
        // Если лайка нет - добавляем
        await NewsLike.create(
          {
            newsId: id,
            userId,
          },
          { transaction: t }
        );

        // Увеличиваем счетчик лайков в новости
        news.likes += 1;
        await news.save({ transaction: t });

        await t.commit();

        res.status(200).json({
          message: 'Лайк добавлен',
          likes: news.likes,
          liked: true,
        });
      }
    } catch (error) {
      // При ошибке откатываем транзакцию
      await t.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Ошибка при обновлении лайков новости:', error);

    // Обработка ошибки дубликата (race condition)
    if (error.name === 'SequelizeUniqueConstraintError' && error.parent?.code === '23505') {
      logger.info('[toggleLikeNews] Duplicate like detected (race condition), returning 429');
      return res.status(429).json({ message: 'Duplicate request' });
    }

    res.status(500).json({ message: 'Ошибка сервера при обновлении лайков новости' });
  }
};

// Проверка лайка пользователя
exports.checkUserLike = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Проверка существования новости
    const news = await News.findByPk(id);
    if (!news) {
      return res.status(404).json({ message: 'Новость не найдена' });
    }

    // Проверка наличия лайка от пользователя
    const existingLike = await NewsLike.findOne({
      where: { newsId: id, userId },
    });

    res.status(200).json({
      liked: !!existingLike,
      likes: news.likes,
    });
  } catch (error) {
    logger.error('Ошибка при проверке лайка новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при проверке лайка новости' });
  }
};

// ==================== Модерация новостей ====================

// Получение всех неподтвержденных новостей (только для модераторов)
exports.getAllNewsNoApprove = async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const offset = (page - 1) * limit;

    const newsNoApprove = await NewsNoApprove.findAndCountAll({
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar'],
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset),
    });

    res.status(200).json({
      items: newsNoApprove.rows,
      total: newsNoApprove.count,
      totalPages: Math.ceil(newsNoApprove.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    logger.error('Ошибка при получении неподтвержденных новостей:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении неподтвержденных новостей' });
  }
};

// Получение конкретной неподтвержденной новости по ID (только для модераторов)
exports.getNewsNoApproveById = async (req, res) => {
  try {
    const { id } = req.params;

    const newsNoApprove = await NewsNoApprove.findByPk(id, {
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar'],
        },
        {
          model: Brand,
          attributes: ['id', 'name', 'logo'],
        },
      ],
    });

    if (!newsNoApprove) {
      return res.status(404).json({ message: 'Неподтвержденная новость не найдена' });
    }

    res.status(200).json(newsNoApprove);
  } catch (error) {
    logger.error('Ошибка при получении неподтвержденной новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении неподтвержденной новости' });
  }
};

// Добавление новости в модерацию (для системы)
exports.submitNewsForApproval = async (req, res) => {
  try {
    const { title, content, source, sourceUrl, category, brandId, importanceLevel } = req.body;
    const createdBy = req.body.createdBy || null;

    // Создание неподтвержденной новости (image will be uploaded after)
    const newsNoApprove = await NewsNoApprove.create({
      title,
      content,
      image: null,
      source,
      sourceUrl,
      category,
      brandId: brandId || null,
      importanceLevel: importanceLevel || 0,
      createdBy,
    });

    // Upload image to S3 if provided
    if (req.file) {
      await uploadNewsImageToS3(req.file.buffer, req.file.originalname, newsNoApprove.id);
      // Note: image URL is now stored in File table, accessed via news.imageFile association
    }

    res.status(201).json({
      message: 'Новость успешно отправлена на модерацию',
      newsNoApprove,
    });
  } catch (error) {
    logger.error('Ошибка при отправке новости на модерацию:', error);
    res.status(500).json({ message: 'Ошибка сервера при отправке новости на модерацию' });
  }
};

// Одобрение новости модератором (только для модераторов)
exports.approveNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { category } = req.body;

    // Проверка существования неподтвержденной новости
    const newsNoApprove = await NewsNoApprove.findByPk(id);
    if (!newsNoApprove) {
      return res.status(404).json({ message: 'Неподтвержденная новость не найдена' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Создание опубликованной новости на основе неподтвержденной
      const news = await News.create(
        {
          title: newsNoApprove.title,
          content: newsNoApprove.content,
          image: newsNoApprove.image,
          category: category || newsNoApprove.category,
          brandId: newsNoApprove.brandId,
          createdBy: req.user.id, // модератор, который одобрил
          publicationDate: new Date(),
        },
        { transaction: t }
      );

      // Удаление неподтвержденной новости
      await newsNoApprove.destroy({ transaction: t });

      // Подтверждение транзакции
      await t.commit();

      res.status(200).json({
        message: 'Новость успешно одобрена и опубликована',
        news,
      });
    } catch (error) {
      // Откат транзакции в случае ошибки
      await t.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Ошибка при одобрении новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при одобрении новости' });
  }
};

// Отклонение новости модератором (только для модераторов)
exports.rejectNews = async (req, res) => {
  try {
    const { id } = req.params;
    const { moderationNote } = req.body;

    // Проверка существования неподтвержденной новости
    const newsNoApprove = await NewsNoApprove.findByPk(id);
    if (!newsNoApprove) {
      return res.status(404).json({ message: 'Неподтвержденная новость не найдена' });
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

    res.status(200).json({
      message: 'Новость отклонена',
      moderationNote,
    });
  } catch (error) {
    logger.error('Ошибка при отклонении новости:', error);
    res.status(500).json({ message: 'Ошибка сервера при отклонении новости' });
  }
};

// Обновление новости на модерации (только для админов)
exports.updateNewsNoApprove = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, brandId } = req.body;
    const userId = req.user.id;

    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin') {
      return res
        .status(403)
        .json({ message: 'У вас нет прав для редактирования новостей на модерации' });
    }

    // Проверка существования новости на модерации
    const newsItem = await NewsNoApprove.findByPk(id);
    if (!newsItem) {
      return res.status(404).json({ message: 'Новость на модерации не найдена' });
    }

    // Подготовка данных для обновления
    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (brandId !== undefined) updateData.brandId = brandId || null;

    // Обработка загруженного изображения (S3)
    if (req.file) {
      // Delete old image from File table
      if (newsItem.image) {
        await File.destroy({
          where: { ownerType: 'news', ownerId: newsItem.id, category: 'news' },
        });

        // Remove old local file if exists (backward compatibility)
        if (
          !newsItem.image.startsWith('http') &&
          fs.existsSync(path.join(__dirname, '..', newsItem.image))
        ) {
          fs.unlinkSync(path.join(__dirname, '..', newsItem.image));
        }
      }

      // Upload to S3
      await uploadNewsImageToS3(req.file.buffer, req.file.originalname, newsItem.id);
      // Note: image URL is now stored in File table, accessed via news.imageFile association
    }

    // Обновление новости
    await newsItem.update(updateData);

    res.status(200).json({
      message: 'Новость на модерации успешно обновлена',
      news: newsItem,
    });
  } catch (error) {
    logger.error('Ошибка при обновлении новости на модерации:', error);
    res
      .status(500)
      .json({
        message: 'Ошибка сервера при обновлении новости на модерации',
        error: error.message,
      });
  }
};
