/**
 * Admin User Service - Business logic for user administration
 * Handles admin operations for user management
 */

const { User } = require('../../database');
const { Op, Sequelize } = require('sequelize');

class AdminUserService {
  /**
   * Get all users with pagination and filtering
   */
  static async getAllUsers(page = 1, limit = 20, filters = {}) {
    const offset = (page - 1) * limit;
    const where = {};

    // Apply filters
    if (filters.search) {
      where[Op.or] = [
        { username: { [Op.iLike]: `%${filters.search}%` } },
        { telegramId: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    if (filters.role) {
      where.role = filters.role;
    }

    if (filters.banned !== undefined) {
      where.banned = filters.banned;
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
    });

    return {
      users: rows,
      total: count,
      page,
      totalPages: Math.ceil(count / limit),
    };
  }

  /**
   * Get user statistics
   */
  static async getUserStats() {
    const totalUsers = await User.count();
    const bannedUsers = await User.count({ where: { banned: true } });
    const adminUsers = await User.count({ where: { role: 'admin' } });
    
    const activeUsers = await User.count({
      where: {
        lastLogin: {
          [Op.gte]: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Last 30 days
        },
      },
    });

    return {
      totalUsers,
      bannedUsers,
      adminUsers,
      activeUsers,
    };
  }

  /**
   * Ban user
   */
  static async banUser(userId, reason = null) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    await user.update({
      banned: true,
      banReason: reason,
    });

    return user;
  }

  /**
   * Unban user
   */
  static async unbanUser(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    await user.update({
      banned: false,
      banReason: null,
    });

    return user;
  }

  /**
   * Delete user
   */
  static async deleteUser(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    await user.destroy();
    return true;
  }

  /**
   * Change user role
   */
  static async changeUserRole(userId, newRole) {
    const validRoles = ['user', 'editor', 'moderator', 'admin'];
    if (!validRoles.includes(newRole)) {
      throw new Error('Invalid role');
    }

    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    await user.update({ role: newRole });
    return user;
  }

  /**
   * Adjust user balance (admin override)
   */
  static async adjustUserBalance(userId, amount, reason = null) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }

    await user.increment('balance', { by: amount });
    
    // Log the adjustment
    return {
      userId,
      newBalance: user.balance + amount,
      adjustment: amount,
      reason,
    };
  }
}

module.exports = AdminUserService;

