/**
 * Admin Show Service - Business logic for show administration
 * Handles admin operations for show management
 */

const { Show, ShowStage, ShowParticipation, User } = require('../../database');
const { Op } = require('sequelize');

class AdminShowService {
  /**
   * Get all shows with participants count
   */
  static async getAllShows(status = null) {
    const where = status ? { status } : {};

    const shows = await Show.findAll({
      where,
      include: [
        {
          model: ShowParticipation,
          as: 'participants',
          attributes: [],
          required: false,
        },
      ],
      attributes: {
        include: [
          [Show.sequelize.fn('COUNT', Show.sequelize.col('participants.id')), 'participantCount'],
        ],
      },
      group: ['Show.id'],
      order: [['createdAt', 'DESC']],
    });

    return shows;
  }

  /**
   * Create new show
   */
  static async createShow(showData) {
    const show = await Show.create(showData);
    return show;
  }

  /**
   * Update show
   */
  static async updateShow(showId, updateData) {
    const show = await Show.findByPk(showId);
    if (!show) {
      throw new Error('Show not found');
    }

    await show.update(updateData);
    return show;
  }

  /**
   * Delete show
   */
  static async deleteShow(showId) {
    const show = await Show.findByPk(showId);
    if (!show) {
      throw new Error('Show not found');
    }

    await show.destroy();
    return true;
  }

  /**
   * Activate show
   */
  static async activateShow(showId) {
    const show = await Show.findByPk(showId);
    if (!show) {
      throw new Error('Show not found');
    }

    await show.update({ status: 'active' });
    return show;
  }

  /**
   * Complete show and determine winners
   */
  static async completeShow(showId) {
    const show = await Show.findByPk(showId, {
      include: [
        {
          model: ShowParticipation,
          as: 'participants',
          include: [{ model: User, as: 'user' }],
          order: [['score', 'DESC']],
        },
      ],
    });

    if (!show) {
      throw new Error('Show not found');
    }

    await show.update({ status: 'completed' });

    // Return top participants
    return {
      show,
      winners: show.participants.slice(0, 3),
    };
  }

  /**
   * Get show statistics
   */
  static async getShowStats(showId) {
    const show = await Show.findByPk(showId);
    if (!show) {
      throw new Error('Show not found');
    }

    const participantCount = await ShowParticipation.count({
      where: { showId },
    });

    const avgScore = await ShowParticipation.findOne({
      where: { showId },
      attributes: [
        [Show.sequelize.fn('AVG', Show.sequelize.col('score')), 'avgScore'],
      ],
    });

    return {
      showId,
      participantCount,
      avgScore: avgScore ? parseFloat(avgScore.dataValues.avgScore) : 0,
      status: show.status,
    };
  }
}

module.exports = AdminShowService;

