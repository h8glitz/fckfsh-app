/**
 * User Balance Service
 * 
 * Business logic for user balance and coin operations.
 */

const { User, Transaction, sequelize } = require('../../database');

/**
 * Get user balance
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Balance information
 */
async function getUserBalance(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'coins', 'donate_coins'],
  });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  return {
    userId: user.id,
    coins: user.coins || 0,
    donateCoins: user.donate_coins || 0,
    totalCoins: (user.coins || 0) + (user.donate_coins || 0),
  };
}

/**
 * Add coins to user balance
 * @param {number} userId - User ID
 * @param {number} amount - Amount to add
 * @param {string} source - Source of coins (purchase, reward, referral, admin)
 * @param {string} description - Transaction description
 * @returns {Promise<Object>} Updated balance
 */
async function addBalance(userId, amount, source = 'admin', description = 'Balance added') {
  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }
  
  const t = await sequelize.transaction();
  
  try {
    // Update user balance
    await User.increment('coins', { 
      by: amount, 
      where: { id: userId },
      transaction: t,
    });
    
    // Create transaction record
    await Transaction.create({
      userId,
      type: 'credit',
      amount,
      source,
      description,
      status: 'completed',
    }, { transaction: t });
    
    await t.commit();
    
    // Get updated balance
    return await getUserBalance(userId);
  } catch (error) {
    await t.rollback();
    throw error;
  }
}

/**
 * Deduct coins from user balance
 * @param {number} userId - User ID
 * @param {number} amount - Amount to deduct
 * @param {string} reason - Reason for deduction
 * @param {string} description - Transaction description
 * @returns {Promise<Object>} Updated balance
 */
async function deductBalance(userId, amount, reason = 'purchase', description = 'Balance deducted') {
  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }
  
  const t = await sequelize.transaction();
  
  try {
    const user = await User.findByPk(userId, { transaction: t });
    
    if (!user) {
      throw new Error('User not found');
    }
    
    if (user.coins < amount) {
      throw new Error('Insufficient balance');
    }
    
    // Deduct from balance
    await User.decrement('coins', { 
      by: amount, 
      where: { id: userId },
      transaction: t,
    });
    
    // Create transaction record
    await Transaction.create({
      userId,
      type: 'debit',
      amount: -amount,
      source: reason,
      description,
      status: 'completed',
    }, { transaction: t });
    
    await t.commit();
    
    // Get updated balance
    return await getUserBalance(userId);
  } catch (error) {
    await t.rollback();
    throw error;
  }
}

/**
 * Transfer coins between users
 * @param {number} fromUserId - Sender user ID
 * @param {number} toUserId - Recipient user ID
 * @param {number} amount - Amount to transfer
 * @param {string} description - Transfer description
 * @returns {Promise<Object>} Transfer result
 */
async function transferBalance(fromUserId, toUserId, amount, description = 'Transfer') {
  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }
  
  if (fromUserId === toUserId) {
    throw new Error('Cannot transfer to yourself');
  }
  
  const t = await sequelize.transaction();
  
  try {
    const fromUser = await User.findByPk(fromUserId, { transaction: t });
    const toUser = await User.findByPk(toUserId, { transaction: t });
    
    if (!fromUser || !toUser) {
      throw new Error('User not found');
    }
    
    if (fromUser.coins < amount) {
      throw new Error('Insufficient balance');
    }
    
    // Deduct from sender
    await User.decrement('coins', { 
      by: amount, 
      where: { id: fromUserId },
      transaction: t,
    });
    
    // Add to recipient
    await User.increment('coins', { 
      by: amount, 
      where: { id: toUserId },
      transaction: t,
    });
    
    // Create transaction records
    await Transaction.create({
      userId: fromUserId,
      type: 'debit',
      amount: -amount,
      source: 'transfer_out',
      description: `Transfer to ${toUser.username}: ${description}`,
      status: 'completed',
    }, { transaction: t });
    
    await Transaction.create({
      userId: toUserId,
      type: 'credit',
      amount,
      source: 'transfer_in',
      description: `Transfer from ${fromUser.username}: ${description}`,
      status: 'completed',
    }, { transaction: t });
    
    await t.commit();
    
    return {
      from: await getUserBalance(fromUserId),
      to: await getUserBalance(toUserId),
      amount,
    };
  } catch (error) {
    await t.rollback();
    throw error;
  }
}

/**
 * Get user transaction history
 * @param {number} userId - User ID
 * @param {Object} options - Query options (limit, offset, type)
 * @returns {Promise<Array>} Transaction history
 */
async function getTransactionHistory(userId, options = {}) {
  const { limit = 50, offset = 0, type = null } = options;
  
  const whereClause = { userId };
  if (type) {
    whereClause.type = type;
  }
  
  const transactions = await Transaction.findAll({
    where: whereClause,
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });
  
  return transactions;
}

module.exports = {
  getUserBalance,
  addBalance,
  deductBalance,
  transferBalance,
  getTransactionHistory,
};

