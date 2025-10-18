/**
 * News Service - Business logic for news operations
 * Handles news CRUD, likes, views, and approval workflow
 */

const { News, NewsNoApprove, NewsLike, NewsView, User, Brand, File } = require('../../database');
const { Op } = require('sequelize');

class NewsService {
  /**
   * Get all news (paginated)
   */
  static async getAllNews(limit = 20, offset = 0, includeUnapproved = false) {
    const where = includeUnapproved ? {} : { approved: true };
    
    return await News.findAll({
      where,
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'username', 'telegramId'],
        },
        {
          model: Brand,
          as: 'brand',
          required: false,
        },
        {
          association: 'imageFile',
          required: false,
        },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });
  }

  /**
   * Get news by ID
   */
  static async getNewsById(newsId) {
    return await News.findByPk(newsId, {
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'username', 'telegramId'],
        },
        {
          model: Brand,
          as: 'brand',
          required: false,
        },
        {
          association: 'imageFile',
          required: false,
        },
      ],
    });
  }

  /**
   * Like news
   */
  static async likeNews(newsId, userId) {
    const [like, created] = await NewsLike.findOrCreate({
      where: { newsId, userId },
    });
    
    if (created) {
      // Increment like count
      await News.increment('likes', { where: { id: newsId } });
    }
    
    return created;
  }

  /**
   * Unlike news
   */
  static async unlikeNews(newsId, userId) {
    const deleted = await NewsLike.destroy({
      where: { newsId, userId },
    });
    
    if (deleted > 0) {
      // Decrement like count
      await News.decrement('likes', { where: { id: newsId } });
    }
    
    return deleted > 0;
  }

  /**
   * Record news view
   */
  static async recordView(newsId, userId) {
    const [view, created] = await NewsView.findOrCreate({
      where: { newsId, userId },
    });
    
    if (created) {
      // Increment view count
      await News.increment('views', { where: { id: newsId } });
    }
    
    return created;
  }

  /**
   * Approve news
   */
  static async approveNews(newsId) {
    return await News.update(
      { approved: true },
      { where: { id: newsId } },
    );
  }

  /**
   * Delete news
   */
  static async deleteNews(newsId) {
    return await News.destroy({
      where: { id: newsId },
    });
  }
}

module.exports = NewsService;

