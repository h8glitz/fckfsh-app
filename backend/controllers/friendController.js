const { User, Friend, Transaction } = require('../models');
const { Op } = require('sequelize');
const crypto = require('crypto');

// Генерация уникального реферального кода
const generateReferralCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

// Получение реферальной ссылки пользователя
// Получение реферальной ссылки пользователя
exports.getReferralLink = async (req, res) => {
  try {
    const userId = req.user.id;
    let user = await User.findByPk(userId);
    
    // Если у пользователя нет реферального кода, создаем его
    if (!user.referralCode) {
      let referralCode;
      let isUnique = false;
      
      // Генерируем уникальный код
      while (!isUnique) {
        referralCode = generateReferralCode();
        const existingUser = await User.findOne({ where: { referralCode } });
        if (!existingUser) {
          isUnique = true;
        }
      }
      
      await user.update({ referralCode });
      user.referralCode = referralCode;
    }
    
    // Формируем ссылку для Telegram Mini App
    const botUsername = process.env.TELEGRAM_BOT_USERNAME || 'fcktestfckdevappbot'; // Исправил fallback
    const appName = process.env.TELEGRAM_APP_NAME || 'testfckdev';
    const referralLink = `https://t.me/${botUsername}/${appName}?startapp=ref_${user.referralCode}`;
    
    res.json({
      referralCode: user.referralCode,
      referralLink,
      totalReferrals: await User.count({ where: { referredBy: userId } }),
      totalEarnings: user.totalReferralEarnings
    });
  } catch (error) {
    console.error('Ошибка при получении реферальной ссылки:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Обработка перехода по реферальной ссылке
exports.processReferral = async (req, res) => {
  try {
    const { referralCode } = req.body;
    const newUserId = req.user.id;

    if (!referralCode) {
      return res.status(400).json({ message: 'Реферальный код не указан' });
    }

    // Находим пользователя по реферальному коду
    const referrer = await User.findOne({ where: { referralCode } });
    if (!referrer) {
      return res.status(404).json({ message: 'Неверный реферальный код' });
    }

    // Проверяем, что пользователь не пытается пригласить сам себя
    if (referrer.id === newUserId) {
      return res.status(400).json({ message: 'Нельзя использовать собственный реферальный код' });
    }

    // Проверяем, что пользователь еще не был приглашен
    const newUser = await User.findByPk(newUserId);
    if (newUser.referredBy) {
      return res.status(400).json({ message: 'Пользователь уже был приглашен' });
    }

    // Обновляем информацию о новом пользователе
    await newUser.update({ referredBy: referrer.id });

    // Создаем запись о дружбе
    await Friend.create({
      userId: referrer.id,
      friendId: newUserId,
      status: 'accepted',
      isReferral: true
    });

    // Создаем обратную запись о дружбе
    await Friend.create({
      userId: newUserId,
      friendId: referrer.id,
      status: 'accepted',
      isReferral: true
    });

    res.json({ 
      message: 'Реферальная связь успешно установлена',
      referrer: {
        id: referrer.id,
        username: referrer.username,
        avatar: referrer.avatar
      }
    });
  } catch (error) {
    console.error('Ошибка при обработке реферала:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение списка друзей
exports.getFriends = async (req, res) => {
  try {
    const userId = req.user.id;

    const friends = await Friend.findAll({
      where: {
        userId,
        status: 'accepted'
      },
      include: [{
        model: User,
        as: 'friend',
        attributes: ['id', 'username', 'avatar', 'level', 'coins']
      }]
    });

    // Получаем информацию о друзьях с дополнительными данными
    const friendsData = await Promise.all(friends.map(async (friendship) => {
      const friend = friendship.friend;

      // Подсчитываем доходы друга за последний день
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const dailyEarnings = await Transaction.sum('amount', {
        where: {
          userId: friendship.friendId,
          type: { [Op.in]: ['reward', 'show_reward'] },
          createdAt: { [Op.gte]: yesterday }
        }
      }) || 0;

      return {
        ...friend.toJSON(),
        isReferral: friendship.isReferral,
        dailyEarnings,
        potentialBonus: Math.floor(dailyEarnings * 0.01) // 1% от дохода
      };
    }));

    res.json(friendsData);
  } catch (error) {
    console.error('Ошибка при получении списка друзей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение статистики рефералов
exports.getReferralStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const totalReferrals = await User.count({ where: { referredBy: userId } });
    const user = await User.findByPk(userId);
    
    // Получаем список рефералов с их статистикой
    const referrals = await User.findAll({
      where: { referredBy: userId },
      attributes: ['id', 'username', 'avatar', 'level', 'coins', 'createdAt']
    });

    // Подсчитываем потенциальный доход за вчера от всех рефералов
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    const referralIds = referrals.map(r => r.id);
    const totalReferralEarnings = await Transaction.sum('amount', {
      where: {
        userId: { [Op.in]: referralIds },
        type: { [Op.in]: ['reward', 'show_reward'] },
        createdAt: { [Op.gte]: yesterday }
      }
    }) || 0;

    const potentialDailyBonus = Math.floor(totalReferralEarnings * 0.01);

    res.json({
      totalReferrals,
      totalEarnings: user.totalReferralEarnings,
      potentialDailyBonus,
      referrals: referrals.map(referral => ({
        ...referral.toJSON(),
        joinedDaysAgo: Math.floor((new Date() - new Date(referral.createdAt)) / (1000 * 60 * 60 * 24))
      }))
    });
  } catch (error) {
    console.error('Ошибка при получении статистики рефералов:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Ежедневное начисление бонусов от рефералов (для cron job)
exports.processDailyReferralBonuses = async () => {
  try {
    console.log('Начинаем обработку ежедневных реферальных бонусов...');

    // Получаем всех пользователей, у которых есть рефералы
    const usersWithReferrals = await User.findAll({
      include: [{
        model: User,
        as: 'referrals',
        attributes: ['id']
      }]
    });

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const startOfYesterday = new Date(yesterday.setHours(0, 0, 0, 0));
    const endOfYesterday = new Date(yesterday.setHours(23, 59, 59, 999));

    for (const user of usersWithReferrals) {
      if (user.referrals && user.referrals.length > 0) {
        const referralIds = user.referrals.map(r => r.id);

        // Подсчитываем доходы рефералов за вчера (только монеты, не сапфиры)
        const referralEarnings = await Transaction.sum('amount', {
          where: {
            userId: { [Op.in]: referralIds },
            type: { [Op.in]: ['reward', 'show_reward'] },
            createdAt: { 
              [Op.gte]: startOfYesterday,
              [Op.lte]: endOfYesterday
            }
          }
        }) || 0;

        if (referralEarnings > 0) {
          const bonus = Math.floor(referralEarnings * 0.01); // 1% от дохода

          if (bonus > 0) {
            // Начисляем бонус
            await user.increment('coins', { by: bonus });
            await user.increment('totalReferralEarnings', { by: bonus });
            await user.update({ lastReferralPayoutDate: new Date() });

            // Создаем транзакцию
            await Transaction.create({
              userId: user.id,
              type: 'referral_bonus',
              amount: bonus,
              description: `Бонус от рефералов за ${yesterday.toLocaleDateString('ru-RU')}`
            });

            console.log(`Пользователю ${user.username} начислен бонус ${bonus} монет от рефералов`);
          }
        }
      }
    }

    console.log('Обработка ежедневных реферальных бонусов завершена');
  } catch (error) {
    console.error('Ошибка при обработке ежедневных реферальных бонусов:', error);
  }
};

module.exports = exports;