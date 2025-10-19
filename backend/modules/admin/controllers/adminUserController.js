const { User } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'admin' });
const { Op, Sequelize } = require('sequelize');

// Получить всех пользователей
const getAllUsers = async (req, res) => {
  try {
    let { page = 1, limit = 20, search = '' } = req.query;
    search = search.trim();
    const offset = (page - 1) * limit;

    const whereClause = search
      ? {
          [Op.or]: [
            { username: { [Op.iLike]: `%${search}%` } },
            Sequelize.literal(`CAST("telegramId" AS TEXT) ILIKE '%${search}%'`),
          ],
        }
      : {};

    const { count, rows: users } = await User.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      attributes: [
        'id',
        'username',
        'telegramId',
        'avatar',
        'coins',
        'donate_coins',
        'level',
        'experience',
        'role',
        'isBanned',
        'banReason',
        'bannedAt',
        'bannedBy',
        'banExpiresAt',
        'createdAt',
        'updatedAt',
      ],
    });

    // Получаем информацию о том, кто забанил пользователей
    const usersWithBanInfo = await Promise.all(
      users.map(async (user) => {
        const userObj = user.toJSON();
        if (userObj.bannedBy) {
          const bannedByUser = await User.findByPk(userObj.bannedBy, {
            attributes: ['username'],
          });
          userObj.bannedByUsername = bannedByUser ? bannedByUser.username : 'Неизвестно';
        }
        return userObj;
      })
    );

    res.json({
      users: usersWithBanInfo,
      totalUsers: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    logger.error('Ошибка при получении пользователей:', error);
    res.status(500).json({ error: 'Ошибка при получении пользователей' });
  }
};

// Забанить пользователя
const banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason, duration } = req.body; // duration в часах, если null - перманентный бан
    const adminId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ error: 'Нельзя забанить администратора' });
    }

    if (user.isBanned) {
      return res.status(400).json({ error: 'Пользователь уже забанен' });
    }

    const banExpiresAt = duration ? new Date(Date.now() + duration * 60 * 60 * 1000) : null;

    await user.update({
      isBanned: true,
      banReason: reason || 'Причина не указана',
      bannedAt: new Date(),
      bannedBy: adminId,
      banExpiresAt,
    });

    res.json({
      message: 'Пользователь успешно забанен',
      user: {
        id: user.id,
        username: user.username,
        isBanned: user.isBanned,
        banReason: user.banReason,
        bannedAt: user.bannedAt,
        banExpiresAt: user.banExpiresAt,
      },
    });
  } catch (error) {
    logger.error('Ошибка при бане пользователя:', error);
    res.status(500).json({ error: 'Ошибка при бане пользователя' });
  }
};

// Разбанить пользователя
const unbanUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    if (!user.isBanned) {
      return res.status(400).json({ error: 'Пользователь не забанен' });
    }

    await user.update({
      isBanned: false,
      banReason: null,
      bannedAt: null,
      bannedBy: null,
      banExpiresAt: null,
    });

    res.json({
      message: 'Пользователь успешно разбанен',
      user: {
        id: user.id,
        username: user.username,
        isBanned: user.isBanned,
      },
    });
  } catch (error) {
    logger.error('Ошибка при разбане пользователя:', error);
    res.status(500).json({ error: 'Ошибка при разбане пользователя' });
  }
};

// Удалить аккаунт пользователя
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const adminId = req.user.id;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ error: 'Нельзя удалить администратора' });
    }

    if (user.id === adminId) {
      return res.status(403).json({ error: 'Нельзя удалить самого себя' });
    }

    await user.destroy();

    res.json({ message: 'Аккаунт пользователя успешно удален' });
  } catch (error) {
    logger.error('Ошибка при удалении пользователя:', error);
    res.status(500).json({ error: 'Ошибка при удалении пользователя' });
  }
};

// Изменить роль пользователя
const changeUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    // Валидация роли
    const validRoles = ['admin', 'moderator', 'editor', 'user'];
    if (role && !validRoles.includes(role)) {
      return res.status(400).json({ error: 'Недопустимая роль' });
    }

    if (role) {
      await user.update({ role });
    }

    res.json({
      message: `Роль пользователя изменена на ${user.role}`,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    logger.error('Ошибка при изменении роли пользователя:', error);
    res.status(500).json({ error: 'Ошибка при изменении роли пользователя' });
  }
};

// Получить статистику пользователей
const getUserStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const bannedUsers = await User.count({ where: { isBanned: true } });
    const adminUsers = await User.count({ where: { role: 'admin' } });
    const activeUsers = await User.count({
      where: {
        updatedAt: {
          [Op.gte]: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // последние 7 дней
        },
      },
    });

    res.json({
      totalUsers,
      bannedUsers,
      adminUsers,
      activeUsers,
    });
  } catch (error) {
    logger.error('Ошибка при получении статистики пользователей:', error);
    res.status(500).json({ error: 'Ошибка при получении статистики пользователей' });
  }
};

module.exports = {
  getAllUsers,
  banUser,
  unbanUser,
  deleteUser,
  changeUserRole,
  getUserStats,
};
