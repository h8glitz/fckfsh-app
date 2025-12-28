const { BrandNews, Brand, User, BrandMember, BrandNewsView } = require('../../database/models');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const S3StorageService = require('../../file-storage/services/S3StorageService');
const logger = require('../../../config/winston').createModuleLogger({ module: 'brand-news' });

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadPath = path.join(__dirname, '..', '..', '..', 'uploads', 'news');
    await fs.mkdir(uploadPath, { recursive: true });
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'news-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|mp4|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Только изображения и видео разрешены'));
    }
  },
});

/**
 * Helper: Generate presigned URL for S3 images
 */
async function getPresignedImageUrl(imagePath) {
  if (!imagePath) return null;

  // If already a full URL, return as-is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // If it's an S3 key, generate presigned URL
  if (imagePath.startsWith('news/') || imagePath.startsWith('brands/') || imagePath.startsWith('items/') || imagePath.startsWith('logos/')) {
    try {
      return await S3StorageService.getPresignedUrl(imagePath, 3600); // 1 hour
    } catch (error) {
      logger.error(`Failed to get presigned URL for ${imagePath}:`, error.message);
      return null;
    }
  }

  // Legacy: local path
  return imagePath;
}

const brandNewsController = {
  // Создать новость бренда
  async createNews(req, res) {
    try {
      const { brandId, title, content } = req.body;
      const userId = req.user.id;

      // Проверяем, является ли пользователь создателем или руководителем бренда
      const brand = await Brand.findByPk(brandId);
      if (!brand) {
        return res.status(404).json({ error: 'Бренд не найден' });
      }

      const isCreator = brand.creatorId === userId;
      const member = await BrandMember.findOne({
        where: { brandId, userId },
      });
      const isLeader = member && member.role === 'руководитель';

      if (!isCreator && !isLeader) {
        return res.status(403).json({ error: 'Только создатель или руководитель бренда может добавлять новости' });
      }

      // Создаем новость
      const newsData = {
        brandId,
        title,
        content,
        createdBy: userId,
        isApproved: false, // По умолчанию требует модерации
      };

      // Добавляем URL изображения или видео если были загружены
      if (req.files) {
        if (req.files.image) {
          newsData.imageUrl = `/uploads/news/${req.files.image[0].filename}`;
        }
        if (req.files.video) {
          newsData.videoUrl = `/uploads/news/${req.files.video[0].filename}`;
        }
      }

      const news = await BrandNews.create(newsData);

      // Загружаем полную информацию для ответа
      const fullNews = await BrandNews.findByPk(news.id, {
        include: [
          {
            model: Brand,
            as: 'brand',
            attributes: ['id', 'name', 'logo'],
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'username', 'avatar'],
          },
        ],
      });

      res.status(201).json(fullNews);
    } catch (error) {
      console.error('Ошибка при создании новости:', error);
      res.status(500).json({ error: 'Не удалось создать новость' });
    }
  },

  // Получить все одобренные новости (для ленты)
  async getApprovedNews(req, res) {
    try {
      const { limit = 20, offset = 0 } = req.query;
      const userId = req.user?.id; // Может быть undefined если не авторизован

      const news = await BrandNews.findAll({
        where: { isApproved: true },
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: Brand,
            as: 'brand',
            attributes: ['id', 'name', 'logo', 'membersCount'],
            required: true, // Исключаем новости с удалёнными брендами
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'username', 'avatar'],
          },
        ],
      });

      // Add liked status for current user
      const newsWithLikes = news.map(item => {
        const newsData = item.toJSON();
        const likedBy = newsData.likedBy || [];
        newsData.liked = userId ? likedBy.includes(userId) : false;
        return newsData;
      });

      res.json(newsWithLikes);
    } catch (error) {
      console.error('Ошибка при получении новостей:', error);
      res.status(500).json({ error: 'Не удалось получить новости' });
    }
  },

  // Получить последнюю новость (для главной страницы брендов)
  async getLatestNews(req, res) {
    try {
      const news = await BrandNews.findOne({
        where: { isApproved: true },
        order: [['createdAt', 'DESC']],
        include: [
          {
            model: Brand,
            as: 'brand',
            attributes: ['id', 'name', 'logo', 'membersCount'],
            required: true, // Исключаем новости с удалёнными брендами
          },
        ],
      });

      if (news) {
        const newsData = news.toJSON();

        // Generate presigned URL for brand logo
        if (newsData.brand?.logo) {
          newsData.brand.logoUrl = await getPresignedImageUrl(newsData.brand.logo);
        }

        // Generate presigned URL for news image if exists
        if (newsData.imageUrl) {
          newsData.imageUrl = await getPresignedImageUrl(newsData.imageUrl);
        }

        res.json(newsData);
      } else {
        res.json(null);
      }
    } catch (error) {
      console.error('Ошибка при получении последней новости:', error);
      res.status(500).json({ error: 'Не удалось получить последнюю новость' });
    }
  },

  // Получить новости конкретного бренда
  async getBrandNews(req, res) {
    try {
      const { brandId } = req.params;
      const { limit = 10, offset = 0, includeUnapproved = false } = req.query;
      const userId = req.user?.id; // Может быть undefined если не авторизован

      const whereCondition = { brandId };

      // Если не запрашиваем неодобренные, показываем только одобренные
      if (!includeUnapproved) {
        whereCondition.isApproved = true;
      }

      const news = await BrandNews.findAll({
        where: whereCondition,
        order: [['createdAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: Brand,
            as: 'brand',
            attributes: ['id', 'name', 'logo'],
            required: true, // Исключаем новости с удалёнными брендами
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'username', 'avatar'],
          },
        ],
      });

      // Generate presigned URLs for brand logos and add liked status
      const newsWithUrls = await Promise.all(
        news.map(async (item) => {
          const newsData = item.toJSON();

          // Generate presigned URL for brand logo
          if (newsData.brand?.logo) {
            newsData.brand.logoUrl = await getPresignedImageUrl(newsData.brand.logo);
          }

          // Generate presigned URL for news image if exists
          if (newsData.imageUrl) {
            newsData.imageUrl = await getPresignedImageUrl(newsData.imageUrl);
          }

          // Add liked status for current user
          const likedBy = newsData.likedBy || [];
          newsData.liked = userId ? likedBy.includes(userId) : false;

          return newsData;
        })
      );

      res.json(newsWithUrls);
    } catch (error) {
      console.error('Ошибка при получении новостей бренда:', error);
      res.status(500).json({ error: 'Не удалось получить новости бренда' });
    }
  },

  // Получить неодобренные новости (для модерации)
  async getUnapprovedNews(req, res) {
    try {
      const userId = req.user.id;

      // Проверяем, является ли пользователь админом
      const user = await User.findByPk(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Только администраторы могут просматривать неодобренные новости' });
      }

      const news = await BrandNews.findAll({
        where: { isApproved: false },
        order: [['createdAt', 'DESC']],
        include: [
          {
            model: Brand,
            as: 'brand',
            attributes: ['id', 'name', 'logo'],
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'username', 'avatar'],
          },
        ],
      });

      res.json(news);
    } catch (error) {
      console.error('Ошибка при получении неодобренных новостей:', error);
      res.status(500).json({ error: 'Не удалось получить неодобренные новости' });
    }
  },

  // Одобрить новость
  async approveNews(req, res) {
    try {
      const { newsId } = req.params;
      const userId = req.user.id;

      // Проверяем, является ли пользователь админом
      const user = await User.findByPk(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Только администраторы могут одобрять новости' });
      }

      const news = await BrandNews.findByPk(newsId);
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }

      // Одобряем новость
      news.isApproved = true;
      news.approvedBy = userId;
      news.approvedAt = new Date();
      await news.save();

      res.json({ message: 'Новость одобрена', news });
    } catch (error) {
      console.error('Ошибка при одобрении новости:', error);
      res.status(500).json({ error: 'Не удалось одобрить новость' });
    }
  },

  // Отклонить новость
  async rejectNews(req, res) {
    try {
      const { newsId } = req.params;
      const userId = req.user.id;

      // Проверяем, является ли пользователь админом
      const user = await User.findByPk(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Только администраторы могут отклонять новости' });
      }

      const news = await BrandNews.findByPk(newsId);
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }

      // Удаляем новость
      await news.destroy();

      res.json({ message: 'Новость отклонена и удалена' });
    } catch (error) {
      console.error('Ошибка при отклонении новости:', error);
      res.status(500).json({ error: 'Не удалось отклонить новость' });
    }
  },

  // Увеличить счетчик просмотров
  async incrementViews(req, res) {
    try {
      const { newsId } = req.params;
      const userId = req.user?.id || null;
      const ipAddress =
        req.ip ||
        req.headers['x-forwarded-for'] ||
        req.connection?.remoteAddress ||
        req.socket?.remoteAddress ||
        'unknown';

      const news = await BrandNews.findByPk(newsId);
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }

      // Проверяем, просматривал ли этот пользователь/IP новость в течение последнего часа
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

      const existingView = await BrandNewsView.findOne({
        where: {
          newsId,
          ...(userId ? { userId } : {}),
          ipAddress,
          viewedAt: {
            [Op.gt]: oneHourAgo,
          },
        },
      });

      if (!existingView) {
        // Создаем запись о просмотре
        await BrandNewsView.create({
          newsId,
          userId,
          ipAddress,
          viewedAt: new Date(),
        });

        // Увеличиваем счетчик просмотров
        news.views += 1;
        await news.save();

        res.json({ views: news.views, isNewView: true });
      } else {
        // Просмотр уже был засчитан
        res.json({ views: news.views, isNewView: false });
      }
    } catch (error) {
      console.error('Ошибка при увеличении просмотров:', error);
      res.status(500).json({ error: 'Не удалось увеличить счетчик просмотров' });
    }
  },

  // Лайк/анлайк новости
  async toggleLike(req, res) {
    try {
      const { newsId } = req.params;
      const userId = req.user.id;

      const news = await BrandNews.findByPk(newsId);
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }

      // Проверяем, есть ли уже лайк от этого пользователя
      // Храним лайки в JSON поле likedBy (массив userId)
      let likedBy = Array.isArray(news.likedBy) ? [...news.likedBy] : [];
      const alreadyLiked = likedBy.includes(userId);

      if (alreadyLiked) {
        // Убираем лайк
        likedBy = likedBy.filter(id => id !== userId);
        news.likes = Math.max(0, (news.likes || 0) - 1);
      } else {
        // Добавляем лайк
        likedBy.push(userId);
        news.likes = (news.likes || 0) + 1;
      }

      // Явно устанавливаем новый массив и помечаем как изменённый
      news.set('likedBy', likedBy);
      news.changed('likedBy', true);
      await news.save();

      res.json({ 
        liked: !alreadyLiked, 
        likesCount: news.likes 
      });
    } catch (error) {
      console.error('Ошибка при лайке новости:', error);
      res.status(500).json({ error: 'Не удалось обработать лайк' });
    }
  },

  // Проверить лайкнул ли пользователь новость
  async checkUserLike(req, res) {
    try {
      const { newsId } = req.params;
      const userId = req.user.id;

      const news = await BrandNews.findByPk(newsId);
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }

      const likedBy = news.likedBy || [];
      const liked = likedBy.includes(userId);

      res.json({ liked });
    } catch (error) {
      console.error('Ошибка при проверке лайка:', error);
      res.status(500).json({ error: 'Не удалось проверить лайк' });
    }
  },

  // Продвинуть новость в общую ленту
  async promoteNews(req, res) {
    try {
      const { newsId } = req.params;
      const userId = req.user.id;

      // Проверяем, является ли пользователь админом
      const user = await User.findByPk(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Только администраторы могут продвигать новости' });
      }

      const news = await BrandNews.findByPk(newsId);
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }

      // Проверяем, что новость одобрена
      if (!news.isApproved) {
        return res.status(400).json({ error: 'Новость должна быть одобрена перед продвижением' });
      }

      // Продвигаем новость
      news.isPromoted = true;
      news.promotedBy = userId;
      news.promotedAt = new Date();
      await news.save();

      res.json({ message: 'Новость продвинута в общую ленту', news });
    } catch (error) {
      console.error('Ошибка при продвижении новости:', error);
      res.status(500).json({ error: 'Не удалось продвинуть новость' });
    }
  },

  // Убрать новость из общей ленты
  async unpromoteNews(req, res) {
    try {
      const { newsId } = req.params;
      const userId = req.user.id;

      // Проверяем, является ли пользователь админом
      const user = await User.findByPk(userId);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'Только администраторы могут управлять продвижением новостей' });
      }

      const news = await BrandNews.findByPk(newsId);
      if (!news) {
        return res.status(404).json({ error: 'Новость не найдена' });
      }

      // Убираем продвижение
      news.isPromoted = false;
      news.promotedBy = null;
      news.promotedAt = null;
      await news.save();

      res.json({ message: 'Новость убрана из общей ленты', news });
    } catch (error) {
      console.error('Ошибка при снятии продвижения новости:', error);
      res.status(500).json({ error: 'Не удалось убрать новость из общей ленты' });
    }
  },

  // Получить продвинутые новости (для общей ленты)
  async getPromotedNews(req, res) {
    try {
      const { limit = 10, offset = 0 } = req.query;

      const news = await BrandNews.findAll({
        where: {
          isApproved: true,
          isPromoted: true,
        },
        order: [['promotedAt', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
        include: [
          {
            model: Brand,
            as: 'brand',
            attributes: ['id', 'name', 'logo', 'membersCount'],
            required: true, // Исключаем новости с удалёнными брендами
          },
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'username', 'avatar'],
          },
        ],
      });

      res.json(news);
    } catch (error) {
      console.error('Ошибка при получении продвинутых новостей:', error);
      res.status(500).json({ error: 'Не удалось получить продвинутые новости' });
    }
  },
};

module.exports = {
  brandNewsController,
  upload,
};