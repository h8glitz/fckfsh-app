/**
 * Item History Service - Track item ownership history
 * Handles history tracking for item transfers
 */

const { ItemHistory } = require('../../database');

class ItemHistoryService {
  /**
   * Log item acquisition
   */
  static async logAcquisition(userItemId, userId, itemId, source, details = {}) {
    return await ItemHistory.create({
      userItemId,
      userId,
      itemId,
      action: 'acquired',
      source,
      details,
    });
  }

  /**
   * Log item transfer
   */
  static async logTransfer(userItemId, fromUserId, toUserId, itemId, details = {}) {
    return await ItemHistory.create({
      userItemId,
      userId: fromUserId,
      itemId,
      action: 'transferred',
      source: 'trade',
      details: {
        ...details,
        toUserId,
      },
    });
  }

  /**
   * Get item history
   */
  static async getItemHistory(itemId) {
    return await ItemHistory.findAll({
      where: { itemId },
      order: [['createdAt', 'DESC']],
    });
  }

  /**
   * Get user's item history
   */
  static async getUserHistory(userId) {
    return await ItemHistory.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });
  }
}

module.exports = ItemHistoryService;

