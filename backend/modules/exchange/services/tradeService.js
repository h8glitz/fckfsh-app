/**
 * Trade Service - Business logic for trading system
 * Handles trade creation, acceptance, rejection, and item transfers
 */

const { Trade, TradeItem, UserItem, Item, ItemHistory, sequelize } = require('../../database');
const { Op } = require('sequelize');

class TradeService {
  /**
   * Create trade offer
   */
  static async createTrade(senderId, receiverId, senderItems, receiverItems) {
    const t = await sequelize.transaction();
    
    try {
      // Create trade
      const trade = await Trade.create({
        senderId,
        receiverId,
        status: 'pending',
      }, { transaction: t });

      // Add sender items
      if (senderItems && senderItems.length > 0) {
        const senderTradeItems = senderItems.map(itemId => ({
          tradeId: trade.id,
          userItemId: itemId,
          fromUserId: senderId,
        }));
        await TradeItem.bulkCreate(senderTradeItems, { transaction: t });
      }

      // Add receiver items
      if (receiverItems && receiverItems.length > 0) {
        const receiverTradeItems = receiverItems.map(itemId => ({
          tradeId: trade.id,
          userItemId: itemId,
          fromUserId: receiverId,
        }));
        await TradeItem.bulkCreate(receiverTradeItems, { transaction: t });
      }

      await t.commit();
      return trade;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * Accept trade
   */
  static async acceptTrade(tradeId, userId) {
    const t = await sequelize.transaction();
    
    try {
      const trade = await Trade.findByPk(tradeId, {
        include: [
          {
            model: TradeItem,
            as: 'items',
            include: [{ model: UserItem, as: 'userItem' }],
          },
        ],
        transaction: t,
      });

      if (!trade) {
        throw new Error('Trade not found');
      }

      if (trade.receiverId !== userId) {
        throw new Error('Only receiver can accept trade');
      }

      if (trade.status !== 'pending') {
        throw new Error('Trade is not pending');
      }

      // Transfer items
      for (const tradeItem of trade.items) {
        const newOwnerId = tradeItem.fromUserId === trade.senderId ? trade.receiverId : trade.senderId;
        
        await UserItem.update(
          { userId: newOwnerId },
          { where: { id: tradeItem.userItemId }, transaction: t },
        );

        // Log item history
        await ItemHistory.create({
          userItemId: tradeItem.userItemId,
          userId: tradeItem.fromUserId,
          itemId: tradeItem.userItem.itemId,
          action: 'transferred',
          source: 'trade',
          details: {
            tradeId: trade.id,
            toUserId: newOwnerId,
          },
        }, { transaction: t });
      }

      // Update trade status
      await trade.update({ status: 'accepted' }, { transaction: t });

      await t.commit();
      return trade;
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * Reject trade
   */
  static async rejectTrade(tradeId, userId) {
    const trade = await Trade.findByPk(tradeId);

    if (!trade) {
      throw new Error('Trade not found');
    }

    if (trade.receiverId !== userId && trade.senderId !== userId) {
      throw new Error('Only trade participants can reject');
    }

    if (trade.status !== 'pending') {
      throw new Error('Trade is not pending');
    }

    await trade.update({ status: 'rejected' });
    return trade;
  }

  /**
   * Cancel trade
   */
  static async cancelTrade(tradeId, userId) {
    const trade = await Trade.findByPk(tradeId);

    if (!trade) {
      throw new Error('Trade not found');
    }

    if (trade.senderId !== userId) {
      throw new Error('Only sender can cancel trade');
    }

    if (trade.status !== 'pending') {
      throw new Error('Trade is not pending');
    }

    await trade.update({ status: 'cancelled' });
    return trade;
  }

  /**
   * Get user trades
   */
  static async getUserTrades(userId, status = null) {
    const where = {
      [Op.or]: [
        { senderId: userId },
        { receiverId: userId },
      ],
    };

    if (status) {
      where.status = status;
    }

    return await Trade.findAll({
      where,
      include: [
        {
          model: TradeItem,
          as: 'items',
          include: [
            {
              model: UserItem,
              as: 'userItem',
              include: [{ model: Item, as: 'item' }],
            },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  /**
   * Get trade by ID
   */
  static async getTradeById(tradeId) {
    return await Trade.findByPk(tradeId, {
      include: [
        {
          model: TradeItem,
          as: 'items',
          include: [
            {
              model: UserItem,
              as: 'userItem',
              include: [{ model: Item, as: 'item' }],
            },
          ],
        },
      ],
    });
  }
}

module.exports = TradeService;

