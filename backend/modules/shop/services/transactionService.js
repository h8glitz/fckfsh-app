/**
 * Transaction Service - Business logic for purchase transactions
 * Handles transaction logging and verification
 */

const { Transaction, User } = require('../../database');

class TransactionService {
  /**
   * Create transaction record
   */
  static async createTransaction(userId, itemId, amount, type, details = {}) {
    return await Transaction.create({
      userId,
      itemId,
      amount,
      type,
      details,
      status: 'completed',
      createdAt: new Date(),
    });
  }

  /**
   * Get user transactions
   */
  static async getUserTransactions(userId, limit = 50) {
    return await Transaction.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit,
    });
  }

  /**
   * Get transaction by ID
   */
  static async getTransactionById(transactionId) {
    return await Transaction.findByPk(transactionId);
  }

  /**
   * Verify user can afford purchase
   */
  static async canAfford(userId, amount, currencyType = 'coins') {
    const user = await User.findByPk(userId);
    if (!user) return false;
    
    if (currencyType === 'coins') {
      return user.balance >= amount;
    } else if (currencyType === 'donate_coins') {
      return user.donateCoins >= amount;
    }
    
    return false;
  }
}

module.exports = TransactionService;

