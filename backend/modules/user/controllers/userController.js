// Controller для работы с пользователями
const { User } = require('../../database');
const { Op } = require('sequelize');
const { calculateReferralEarnings } = require('./referralController');
const { telegramHelper } = require('../../shared');
const { isUserSubscribedToChannel } = telegramHelper;
const logger = require('../../../config/winston').createModuleLogger({ module: 'user' });

// Поиск пользователей по username
exports.searchUsers = async (req, res) => {
  try {
    const { search } = req.query;
    if (!search || search.trim() === '') {
      return res.json([]);
    }
    const users = await User.findAll({
      where: {
        username: {
          [Op.iLike]: `%${search}%`,
        },
      },
      attributes: ['id', 'username', 'avatar'],
      limit: 20,
    });
    res.json(users);
  } catch (error) {
    logger.error('Error searching users', { error: error.message, search: req.query.search });
    res.status(500).json({ message: 'Ошибка сервера при поиске пользователей' });
  }
};

// Получение награды каждые 3 часа
exports.claimReward = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Проверяем подписку на Telegram канал
    if (!user.telegramId) {
      return res.status(400).json({
        success: false,
        message: 'Для получения награды необходимо привязать Telegram аккаунт.',
      });
    }

    const isSubscribed = await isUserSubscribedToChannel(user.telegramId);
    if (!isSubscribed) {
      return res.status(403).json({
        success: false,
        message: 'Для получения награды необходимо подписаться на наш Telegram канал @fckfsh.',
      });
    }


    const now = new Date();
    const REWARD_COOLDOWN_HOURS = 3; // Кулдаун в часах
    const REWARD_AMOUNT = 10; // Количество глэмов
    
    // Проверяем, прошло ли достаточно времени с последнего получения награды
    if (user.lastClaimed) {
      const lastClaimed = new Date(user.lastClaimed);
      const hoursSinceLastClaim = (now - lastClaimed) / (1000 * 60 * 60);
      
      if (hoursSinceLastClaim < REWARD_COOLDOWN_HOURS) {
        // Рассчитываем оставшееся время
        const remainingMinutes = Math.floor((REWARD_COOLDOWN_HOURS * 60) - (hoursSinceLastClaim * 60));
        const hours = Math.floor(remainingMinutes / 60);
        const minutes = remainingMinutes % 60;
        
        return res.status(400).json({
          success: false,
          message: 'Вы еще не можете получить награду',
          nextReward: {
            hours,
            minutes,
            timestamp: new Date(lastClaimed.getTime() + (REWARD_COOLDOWN_HOURS * 60 * 60 * 1000)).getTime(),
          },
        });
      }
    }
    
    // Обновляем баланс и время последнего получения награды
    user.coins += REWARD_AMOUNT;
    user.lastClaimed = now;
    await user.save();
    
    // Начисляем реферальный доход (1% от полученной суммы)
    await calculateReferralEarnings(userId, REWARD_AMOUNT);
    
    // Возвращаем успешный ответ с информацией
    res.json({
      success: true,
      message: `Вы получили ${REWARD_AMOUNT} глэмов!`,
      newBalance: user.coins,
      nextRewardTime: new Date(now.getTime() + (REWARD_COOLDOWN_HOURS * 60 * 60 * 1000)).getTime(),
    });
    
  } catch (error) {
    logger.error('Error claiming reward', { error: error.message, userId: req.user.id });
    res.status(500).json({ message: 'Ошибка сервера при получении награды' });
  }
};

// Проверка статуса награды (доступна или нет)
exports.checkRewardStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    const now = new Date();
    const REWARD_COOLDOWN_HOURS = 3; // Кулдаун в часах
    
    // Если награда еще не была получена или прошло достаточно времени
    if (!user.lastClaimed) {
      return res.json({
        canClaim: true,
        message: 'Награда доступна!',
      });
    }
    
    const lastClaimed = new Date(user.lastClaimed);
    const hoursSinceLastClaim = (now - lastClaimed) / (1000 * 60 * 60);
    
    if (hoursSinceLastClaim >= REWARD_COOLDOWN_HOURS) {
      return res.json({
        canClaim: true,
        message: 'Награда доступна!',
      });
    } else {
      // Рассчитываем оставшееся время
      const remainingMinutes = Math.floor((REWARD_COOLDOWN_HOURS * 60) - (hoursSinceLastClaim * 60));
      const hours = Math.floor(remainingMinutes / 60);
      const minutes = remainingMinutes % 60;
      
      return res.json({
        canClaim: false,
        message: 'Награда пока недоступна',
        nextReward: {
          hours,
          minutes,
          timestamp: new Date(lastClaimed.getTime() + (REWARD_COOLDOWN_HOURS * 60 * 60 * 1000)).getTime(),
        },
      });
    }
    
  } catch (error) {
    logger.error('Error checking reward status', { error: error.message, userId: req.user.id });
    res.status(500).json({ message: 'Ошибка сервера при проверке статуса награды' });
  }
};

// Обновление статуса отображения приветственного модального окна
exports.updateWelcomeModalStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Устанавливаем флаг в true - пользователь увидел модальное окно
    user.hasSeenWelcomeModal = true;
    await user.save();
    
    res.json({
      success: true,
      message: 'Статус модального окна обновлен',
    });
  } catch (error) {
    logger.error('Error updating welcome modal status', { error: error.message, userId: req.user.id });
    res.status(500).json({ message: 'Ошибка сервера при обновлении статуса' });
  }
};

// Проверка статуса приветственного модального окна
exports.getWelcomeModalStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    res.json({
      hasSeenWelcomeModal: user.hasSeenWelcomeModal,
    });
  } catch (error) {
    logger.error('Error getting welcome modal status', { error: error.message, userId: req.user.id });
    res.status(500).json({ message: 'Ошибка сервера при получении статуса' });
  }
};

// Обновление статуса возможности получать трейды
exports.updateTradeStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const { canReceiveTrades } = req.body;
    
    if (typeof canReceiveTrades !== 'boolean') {
      return res.status(400).json({ message: 'Некорректное значение canReceiveTrades' });
    }

    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    user.canReceiveTrades = canReceiveTrades;
    await user.save();
    
    res.json({
      success: true,
      canReceiveTrades: user.canReceiveTrades,
      message: 'Статус трейдов обновлен',
    });
  } catch (error) {
    logger.error('Error updating trades status', { error: error.message, userId: req.user.id });
    res.status(500).json({ message: 'Ошибка сервера при обновлении статуса трейдов' });
  }
};

// Получение статуса возможности получать трейды
exports.getTradeStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    res.json({
      canReceiveTrades: user.canReceiveTrades,
    });
  } catch (error) {
    logger.error('Error getting trades status', { error: error.message, userId: req.user.id });
    res.status(500).json({ message: 'Ошибка сервера при получении статуса трейдов' });
  }
};
