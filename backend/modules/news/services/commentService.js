/**
 * Comment Service - Business logic for comment operations
 * Handles comment CRUD and moderation
 */

const { Comment, User, News } = require('../../database');
const { Op } = require('sequelize');

class CommentService {
  /**
   * Get comments by news ID
   */
  static async getCommentsByNewsId(newsId, limit = 50, offset = 0) {
    return await Comment.findAll({
      where: { newsId },
      include: [
        {
          model: User,
          as: 'author',
          attributes: ['id', 'username', 'telegramId'],
        },
      ],
      order: [['createdAt', 'ASC']],
      limit,
      offset,
    });
  }

  /**
   * Create comment
   */
  static async createComment(newsId, userId, text) {
    return await Comment.create({
      newsId,
      userId,
      text,
    });
  }

  /**
   * Delete comment
   */
  static async deleteComment(commentId, userId) {
    return await Comment.destroy({
      where: {
        id: commentId,
        userId, // Only author can delete their comment
      },
    });
  }

  /**
   * Delete comment (admin)
   */
  static async deleteCommentAdmin(commentId) {
    return await Comment.destroy({
      where: { id: commentId },
    });
  }
}

module.exports = CommentService;

