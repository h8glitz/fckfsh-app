/**
 * Show Stage Service - Business logic for show stages
 * Handles stage progression and voting
 */

const { ShowStage, ShowParticipation } = require('../../database');

class ShowStageService {
  /**
   * Get stages for show
   */
  static async getStagesByShowId(showId) {
    return await ShowStage.findAll({
      where: { showId },
      order: [['stageOrder', 'ASC']],
    });
  }

  /**
   * Get current stage
   */
  static async getCurrentStage(showId) {
    return await ShowStage.findOne({
      where: {
        showId,
        status: 'active',
      },
    });
  }

  /**
   * Complete stage and move to next
   */
  static async completeStage(stageId) {
    const stage = await ShowStage.findByPk(stageId);
    if (!stage) {
      throw new Error('Stage not found');
    }

    // Mark current stage as completed
    await stage.update({ status: 'completed' });

    // Find and activate next stage
    const nextStage = await ShowStage.findOne({
      where: {
        showId: stage.showId,
        stageOrder: stage.stageOrder + 1,
      },
    });

    if (nextStage) {
      await nextStage.update({ status: 'active' });
    }

    return nextStage;
  }

  /**
   * Submit vote for stage
   */
  static async submitVote(stageId, userId, participationId, score) {
    const participation = await ShowParticipation.findByPk(participationId);
    if (!participation) {
      throw new Error('Participation not found');
    }

    // Add score to participation
    await participation.increment('score', { by: score });

    return participation;
  }
}

module.exports = ShowStageService;

