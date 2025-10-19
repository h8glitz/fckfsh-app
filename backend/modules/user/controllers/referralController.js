const { User, Referral, Transaction } = require('../../database');
const { Op } = require('sequelize');
const crypto = require('crypto');
const logger = require('../../../config/winston').createModuleLogger({ module: 'user' });

// Генерация уникального реферального кода
const generateReferralCode = async () => {
  let code;
  let isUnique = false;

  while (!isUnique) {
    code = crypto.randomBytes(4).toString('hex').toUpperCase();
    const existingUser = await User.findOne({ where: { referralCode: code } });
    if (!existingUser) {
      isUnique = true;
    }
  }

  return code;
};

// Получение или создание реферального кода пользователя
exports.getReferralCode = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Если у пользователя нет реферального кода, создаем его
    if (!user.referralCode) {
      const referralCode = await generateReferralCode();
      await user.update({ referralCode });
      user.referralCode = referralCode;
    }

    res.json({ referralCode: user.referralCode });
  } catch (error) {
    logger.error('Ошибка получения реферального кода:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение статистики рефералов
exports.getReferralStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Получаем всех рефералов пользователя
    const referrals = await Referral.findAll({
      where: { referrerId: userId },
      include: [
        {
          model: User,
          as: 'referredUser',
          attributes: ['id', 'username', 'avatar', 'coins', 'createdAt'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    // Получаем пользователя с общей статистикой
    const user = await User.findByPk(userId, {
      attributes: ['totalReferralEarnings', 'lastReferralPayoutDate'],
    });

    // Подсчитываем статистику
    const totalReferrals = referrals.length;
    const activeReferrals = referrals.filter((r) => r.status === 'active').length;
    const totalEarnings = user.totalReferralEarnings || 0;

    res.json({
      totalReferrals,
      activeReferrals,
      totalEarnings,
      lastPayoutDate: user.lastReferralPayoutDate,
      referrals: referrals.map((r) => ({
        id: r.id,
        user: r.referredUser,
        status: r.status,
        earnings: r.totalEarnings,
        joinedAt: r.createdAt,
      })),
    });
  } catch (error) {
    logger.error('Ошибка получения статистики рефералов:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Обработка реферальной ссылки при регистрации
exports.processReferralCode = async (req, res) => {
  try {
    const { referralCode } = req.body;
    const userId = req.user.id;

    if (!referralCode) {
      return res.status(400).json({ message: 'Реферальный код не указан' });
    }

    // Находим пользователя по реферальному коду
    const referrer = await User.findOne({ where: { referralCode } });

    if (!referrer) {
      return res.status(404).json({ message: 'Неверный реферальный код' });
    }

    if (referrer.id === userId) {
      return res.status(400).json({ message: 'Нельзя использовать собственный реферальный код' });
    }

    // Проверяем, не использовал ли пользователь уже реферальный код
    const existingReferral = await Referral.findOne({
      where: { referredUserId: userId },
    });

    if (existingReferral) {
      return res.status(400).json({ message: 'Вы уже использовали реферальный код' });
    }

    // Создаем запись о реферале
    await Referral.create({
      referrerId: referrer.id,
      referredUserId: userId,
      status: 'active',
    });

    // Обновляем поле referredBy у пользователя
    await User.update({ referredBy: referrer.id }, { where: { id: userId } });

    // Даем бонус новому пользователю (например, 50 монет)
    const newUserBonus = 50;
    await User.increment('coins', {
      by: newUserBonus,
      where: { id: userId },
    });

    // Даем бонус рефереру (например, 100 монет)
    const referrerBonus = 100;
    await User.increment('coins', {
      by: referrerBonus,
      where: { id: referrer.id },
    });

    // Создаем транзакции для отслеживания
    await Transaction.create({
      userId: userId,
      type: 'reward',
      amount: newUserBonus,
      description: 'Бонус за использование реферального кода',
    });

    await Transaction.create({
      userId: referrer.id,
      type: 'reward',
      amount: referrerBonus,
      description: `Бонус за приглашение пользователя ${req.user.username || userId}`,
    });

    res.json({
      success: true,
      message: `Реферальный код применен! Вы получили ${newUserBonus} монет`,
      bonus: newUserBonus,
    });
  } catch (error) {
    logger.error('Ошибка обработки реферального кода:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Начисление процентов с активности рефералов (вызывается периодически)
exports.calculateReferralEarnings = async (userId, amount) => {
  try {
    // Находим всех активных рефереров для данного пользователя
    const referralRecord = await Referral.findOne({
      where: {
        referredUserId: userId,
        status: 'active',
      },
      include: [
        {
          model: User,
          as: 'referrer',
        },
      ],
    });

    if (!referralRecord) {
      return; // Нет реферера
    }

    // Рассчитываем 1% от суммы
    const referralEarning = Math.floor(amount * 0.01);

    if (referralEarning > 0) {
      // Начисляем монеты рефереру
      await User.increment('coins', {
        by: referralEarning,
        where: { id: referralRecord.referrerId },
      });

      // Обновляем статистику реферала
      await Referral.increment('totalEarnings', {
        by: referralEarning,
        where: { id: referralRecord.id },
      });

      // Обновляем общую статистику пользователя
      await User.increment('totalReferralEarnings', {
        by: referralEarning,
        where: { id: referralRecord.referrerId },
      });

      await User.update(
        { lastReferralPayoutDate: new Date() },
        { where: { id: referralRecord.referrerId } }
      );

      // Создаем транзакцию
      await Transaction.create({
        userId: referralRecord.referrerId,
        type: 'reward',
        amount: referralEarning,
        description: `Реферальный доход (1% от ${amount} монет)`,
        targetUserId: userId,
      });

      console.log(
        `Реферальный доход: ${referralEarning} монет для пользователя ${referralRecord.referrerId}`
      );
    }
  } catch (error) {
    logger.error('Ошибка начисления реферального дохода:', error);
  }
};

// Получение списка друзей (только рефералы) с пагинацией и поиском
exports.getFriends = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit, offset = 0, search = '' } = req.query;

    const whereCondition = {
      referrerId: userId,
    };

    const includeOptions = [
      {
        model: User,
        as: 'referredUser',
        attributes: ['id', 'username', 'avatar', 'coins', 'level'],
        where: search
          ? {
              username: {
                [Op.iLike]: `%${search}%`,
              },
            }
          : undefined,
      },
    ];

    // Получаем рефералов пользователя с пагинацией и поиском
    const findOptions = {
      where: whereCondition,
      include: includeOptions,
      offset: parseInt(offset),
      order: [['totalEarnings', 'DESC']],
      distinct: true,
    };

    if (limit) {
      findOptions.limit = parseInt(limit);
    }

    const { count, rows: myReferrals } = await Referral.findAndCountAll(findOptions);

    // Получаем информацию о том, кто пригласил текущего пользователя
    const myReferrer = await Referral.findOne({
      where: { referredUserId: userId },
      include: [
        {
          model: User,
          as: 'referrer',
          attributes: ['id', 'username', 'avatar', 'coins', 'level'],
        },
      ],
    });

    const friends = myReferrals.map((r) => ({
      id: r.referredUser.id,
      username: r.referredUser.username,
      avatar: r.referredUser.avatar,
      coins: r.referredUser.coins,
      level: r.referredUser.level,
      isReferral: true,
      joinedAt: r.createdAt,
      potentialBonus: r.totalEarnings || 0,
    }));

    res.json({
      friends: friends,
      total: count,
      referrer: myReferrer
        ? {
            id: myReferrer.referrer.id,
            username: myReferrer.referrer.username,
            avatar: myReferrer.referrer.avatar,
            coins: myReferrer.referrer.coins,
            level: myReferrer.referrer.level,
          }
        : null,
      hasReferrals: friends.length > 0,
    });
  } catch (error) {
    logger.error('Ошибка получения списка друзей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

module.exports = exports;
