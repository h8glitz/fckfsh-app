/**
 * User Service
 * 
 * Business logic for user management operations.
 */

const { User, sequelize } = require('../../database');
const { Op } = require('sequelize');

/**
 * Search users by username
 * @param {string} search - Search query
 * @returns {Promise<Array>} Matching users
 */
async function searchUsers(search) {
  if (!search || search.length < 2) {
    return [];
  }
  
  const users = await User.findAll({
    where: {
      username: {
        [Op.like]: `%${search}%`,
      },
    },
    attributes: ['id', 'username', 'avatar', 'coins', 'level'],
    limit: 10,
  });
  
  return users;
}

/**
 * Get user by ID
 * @param {number} userId - User ID
 * @returns {Promise<Object>} User data
 */
async function getUser(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'username', 'avatar', 'coins', 'level', 'telegramId', 'role'],
  });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  return user;
}

/**
 * Update user data
 * @param {number} userId - User ID
 * @param {Object} updateData - Data to update
 * @returns {Promise<Object>} Updated user
 */
async function updateUser(userId, updateData) {
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Only allow certain fields to be updated
  const allowedFields = ['username', 'language', 'avatar'];
  const filteredData = {};
  
  allowedFields.forEach(field => {
    if (updateData[field] !== undefined) {
      filteredData[field] = updateData[field];
    }
  });
  
  await user.update(filteredData);
  return user;
}

/**
 * Ban user
 * @param {number} userId - User ID
 * @param {string} reason - Ban reason
 * @param {Date} expiresAt - Ban expiration date (null for permanent)
 * @returns {Promise<Object>} Updated user
 */
async function banUser(userId, reason, expiresAt = null) {
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  await user.update({
    isBanned: true,
    banReason: reason,
    bannedAt: new Date(),
    banExpiresAt: expiresAt,
  });
  
  return user;
}

/**
 * Unban user
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Updated user
 */
async function unbanUser(userId) {
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  await user.update({
    isBanned: false,
    banReason: null,
    bannedAt: null,
    banExpiresAt: null,
  });
  
  return user;
}

/**
 * Delete user
 * @param {number} userId - User ID
 */
async function deleteUser(userId) {
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  await user.destroy();
}

/**
 * Change user role
 * @param {number} userId - User ID
 * @param {string} role - New role (user, admin, moderator, editor)
 * @returns {Promise<Object>} Updated user
 */
async function changeUserRole(userId, role) {
  const validRoles = ['user', 'admin', 'moderator', 'editor'];
  
  if (!validRoles.includes(role)) {
    throw new Error('Invalid role');
  }
  
  const user = await User.findByPk(userId);
  
  if (!user) {
    throw new Error('User not found');
  }
  
  await user.update({ role });
  return user;
}

/**
 * Get user statistics
 * @param {number} userId - User ID
 * @returns {Promise<Object>} User stats
 */
async function getUserStats(userId) {
  const user = await User.findByPk(userId, {
    attributes: ['id', 'username', 'coins', 'level', 'experience', 'createdAt'],
  });
  
  if (!user) {
    throw new Error('User not found');
  }
  
  // Can be extended with more stats (items count, trades, etc.)
  return {
    user,
    totalCoins: user.coins || 0,
    level: user.level || 1,
    experience: user.experience || 0,
    accountAge: Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
  };
}

module.exports = {
  searchUsers,
  getUser,
  updateUser,
  banUser,
  unbanUser,
  deleteUser,
  changeUserRole,
  getUserStats,
};

