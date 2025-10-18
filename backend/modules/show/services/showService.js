/**
 * Show Service - Business logic for fashion shows
 * Handles show management and participation
 */

const { Show, ShowParticipation, ShowStage, User, Brand } = require('../../database');
const { Op } = require('sequelize');

class ShowService {
  /**
   * Get all shows
   */
  static async getAllShows(status = null) {
    const where = status ? { status } : {};
    
    return await Show.findAll({
      where,
      include: [
        {
          model: Brand,
          as: 'brand',
          required: false,
        },
        {
          association: 'scenarioFile',
          required: false,
        },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  /**
   * Get show by ID
   */
  static async getShowById(showId) {
    return await Show.findByPk(showId, {
      include: [
        {
          model: Brand,
          as: 'brand',
          required: false,
        },
        {
          association: 'scenarioFile',
          required: false,
        },
        {
          model: ShowStage,
          as: 'stages',
          separate: true,
          order: [['stageOrder', 'ASC']],
        },
      ],
    });
  }

  /**
   * Participate in show
   */
  static async participate(showId, userId) {
    const show = await Show.findByPk(showId);
    if (!show) {
      throw new Error('Show not found');
    }

    if (show.status !== 'active') {
      throw new Error('Show is not active');
    }

    const [participation, created] = await ShowParticipation.findOrCreate({
      where: { showId, userId },
      defaults: {
        status: 'participating',
        joinedAt: new Date(),
      },
    });

    return { participation, created };
  }

  /**
   * Get show leaderboard
   */
  static async getLeaderboard(showId, limit = 10) {
    return await ShowParticipation.findAll({
      where: { showId },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'telegramId'],
        },
      ],
      order: [['score', 'DESC']],
      limit,
    });
  }
}

module.exports = ShowService;

