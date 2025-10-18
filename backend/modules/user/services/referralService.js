/**
 * Referral Service
 * 
 * Business logic for referral system operations.
 */

const { User, Referral, Transaction } = require('../../database');
const crypto = require('crypto');
const { Op } = require('sequelize');

/**
 * Generate unique referral code
 * @returns {Promise<string>} Unique referral code
 */
async function generateReferralCode() {
  let code;
  let isUnique = false;
  
  while (!isUnique) {
    code = crypto.randomBytes(4).toString('hex').toUpperCase();
    const existing = await User.findOne({ where: { referralCode: code } });
    if (!existing) {
      isUnique = true;
    }
  }
  
  return code;
}

/**
 * Get or create referral code for user
 * @param {number} userId - User ID
 * @returns {Promise<string>} Referral code
 */
async function getOrCreateReferralCode(userId) {
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  if (user.referralCode) {
    return user.referralCode;
  }
  
  const referralCode = await generateReferralCode();
  await user.update({ referralCode });
  
  return referralCode;
}

/**
 * Get user's referrals
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Referral data
 */
async function getUserReferrals(userId) {
  const referrals = await Referral.findAll({
    where: { referrerId: userId },
    include: [{
      model: User,
      as: 'referredUser',
      attributes: ['id', 'username', 'avatar', 'coins', 'level', 'createdAt'],
    }],
    order: [['createdAt', 'DESC']],
  });
  
  const totalReferrals = referrals.length;
  const activeReferrals = referrals.filter(r => r.status === 'active').length;
  const totalEarnings = referrals.reduce((sum, r) => sum + (r.totalEarnings || 0), 0);
  
  return {
    referrals: referrals.map(r => ({
      id: r.id,
      user: r.referredUser,
      joinedAt: r.createdAt,
      earnings: r.totalEarnings || 0,
      status: r.status,
    })),
    stats: {
      totalReferrals,
      activeReferrals,
      totalEarnings,
    },
  };
}

/**
 * Calculate referral earnings based on referred user activity
 * @param {number} referrerId - Referrer user ID
 * @param {number} referredUserId - Referred user ID
 * @param {number} amount - Transaction amount
 * @param {string} activityType - Type of activity (purchase, trade, etc.)
 * @returns {Promise<number>} Earnings amount
 */
async function calculateReferralEarnings(referrerId, referredUserId, amount, activityType = 'purchase') {
  const referral = await Referral.findOne({
    where: {
      referrerId,
      referredUserId,
      status: 'active',
    },
  });
  
  if (!referral) {
    return 0;
  }
  
  // Earnings percentage based on activity type
  const earningsRates = {
    purchase: 0.05,  // 5% of purchase
    trade: 0.03,     // 3% of trade value
    default: 0.02,    // 2% of other activities
  };
  
  const rate = earningsRates[activityType] || earningsRates.default;
  const earnings = Math.floor(amount * rate);
  
  if (earnings > 0) {
    // Credit earnings to referrer
    await User.increment('coins', { by: earnings, where: { id: referrerId } });
    
    // Update total earnings in referral record
    await referral.increment('totalEarnings', { by: earnings });
    
    // Create transaction record
    await Transaction.create({
      userId: referrerId,
      type: 'credit',
      amount: earnings,
      source: 'referral_earnings',
      description: `Referral earnings from user ${referredUserId} (${activityType})`,
      status: 'completed',
    });
  }
  
  return earnings;
}

/**
 * Get referral statistics for user
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Referral statistics
 */
async function getReferralStats(userId) {
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Get referrals made by this user
  const myReferrals = await Referral.count({
    where: { referrerId: userId },
  });
  
  // Get who referred this user
  const myReferrer = await Referral.findOne({
    where: { referredUserId: userId },
    include: [{
      model: User,
      as: 'referrer',
      attributes: ['id', 'username', 'avatar'],
    }],
  });
  
  // Calculate total referral earnings
  const totalEarnings = await Referral.sum('totalEarnings', {
    where: { referrerId: userId },
  }) || 0;
  
  return {
    referralCode: user.referralCode || await getOrCreateReferralCode(userId),
    totalReferrals: myReferrals,
    totalEarnings,
    referredBy: myReferrer ? myReferrer.referrer : null,
  };
}

/**
 * Apply referral code (used during user registration)
 * @param {number} userId - New user ID
 * @param {string} referralCode - Referral code
 * @returns {Promise<Object>} Referral result
 */
async function applyReferralCode(userId, referralCode) {
  if (!referralCode) {
    return { success: false, message: 'No referral code provided' };
  }
  
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }
  
  // Check if user already used a referral code
  const existingReferral = await Referral.findOne({
    where: { referredUserId: userId },
  });
  
  if (existingReferral) {
    return { success: false, message: 'User already used a referral code' };
  }
  
  // Find referrer
  let referrer = await User.findOne({ where: { referralCode } });
  
  // Backward compatibility - search by ID
  if (!referrer && /^\d+$/.test(referralCode)) {
    referrer = await User.findByPk(parseInt(referralCode));
  }
  
  if (!referrer) {
    return { success: false, message: 'Invalid referral code' };
  }
  
  if (referrer.id === userId) {
    return { success: false, message: 'Cannot refer yourself' };
  }
  
  // Create referral record
  await Referral.create({
    referrerId: referrer.id,
    referredUserId: userId,
    status: 'active',
  });
  
  await user.update({ referredBy: referrer.id });
  
  // Grant bonuses
  const newUserBonus = 50;
  const referrerBonus = 100;
  
  await Promise.all([
    User.increment('coins', { by: newUserBonus, where: { id: userId } }),
    User.increment('coins', { by: referrerBonus, where: { id: referrer.id } }),
  ]);
  
  // Create transaction records
  await Transaction.create({
    userId,
    type: 'credit',
    amount: newUserBonus,
    source: 'referral_bonus',
    description: 'Welcome bonus for using referral code',
    status: 'completed',
  });
  
  await Transaction.create({
    userId: referrer.id,
    type: 'credit',
    amount: referrerBonus,
    source: 'referral_bonus',
    description: `Referral bonus for inviting user ${userId}`,
    status: 'completed',
  });
  
  return {
    success: true,
    newUserBonus,
    referrerBonus,
    referrer: {
      id: referrer.id,
      username: referrer.username,
    },
  };
}

module.exports = {
  generateReferralCode,
  getOrCreateReferralCode,
  getUserReferrals,
  calculateReferralEarnings,
  getReferralStats,
  applyReferralCode,
};

