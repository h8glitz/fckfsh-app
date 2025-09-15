// Controller для работы с пользователями
const { User } = require('../models');
const { Op } = require('sequelize');
const { calculateReferralEarnings } = require('./referralController');
const { isUserSubscribedToChannel } = require('../utils/telegramHelper');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

// Поиск пользователей по username
exports.searchUsers = async (req, res, next) => {
  try {
    const { search } = req.query;
    if (!search || search.trim() === '') {
      return res.json([]);
    }
    const users = await User.findAll({
      where: {
        username: {
          [Op.iLike]: `%${search}%`
        }
      },
      attributes: ['id', 'username', 'avatar'],
      limit: 20
    });
    return success(res, users, 'Пользователи найдены успешно');
  } catch (error) {
    console.error('Ошибка при поиске пользователей:', error);
    return next(ApiError.internal('Ошибка сервера при поиске пользователей'));
  }
};

// Получение награды каждые 3 часа
exports.claimReward = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
    }

    // Проверяем подписку на Telegram канал
    if (!user.telegramId) {
      return next(ApiError.badRequest('Для получения награды необходимо привязать Telegram аккаунт.'));
    }

    const isSubscribed = await isUserSubscribedToChannel(user.telegramId);
    if (!isSubscribed) {
      return next(ApiError.forbidden('Для получения награды необходимо подписаться на наш Telegram канал @fckfsh.'));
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
        
        return next(ApiError.badRequest('Вы еще не можете получить награду', {
          nextReward: {
            hours,
            minutes,
            timestamp: new Date(lastClaimed.getTime() + (REWARD_COOLDOWN_HOURS * 60 * 60 * 1000)).getTime()
          }
        }));
      }
    }
    
    // Обновляем баланс и время последнего получения награды
    user.coins += REWARD_AMOUNT;
    user.lastClaimed = now;
    await user.save();
    
    // Начисляем реферальный доход (1% от полученной суммы)
    await calculateReferralEarnings(userId, REWARD_AMOUNT);
    
    // Возвращаем успешный ответ с информацией
    return success(res, {
      newBalance: user.coins,
      nextRewardTime: new Date(now.getTime() + (REWARD_COOLDOWN_HOURS * 60 * 60 * 1000)).getTime()
    }, `Вы получили ${REWARD_AMOUNT} глэмов!`);
    
  } catch (error) {
    console.error('Ошибка при получении награды:', error);
    return next(ApiError.internal('Ошибка сервера при получении награды'));
  }
};

// Проверка статуса награды (доступна или нет)
exports.checkRewardStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
    }

    const now = new Date();
    const REWARD_COOLDOWN_HOURS = 3; // Кулдаун в часах
    
    // Если награда еще не была получена или прошло достаточно времени
    if (!user.lastClaimed) {
      return success(res, {
        canClaim: true
      }, 'Награда доступна!');
    }
    
    const lastClaimed = new Date(user.lastClaimed);
    const hoursSinceLastClaim = (now - lastClaimed) / (1000 * 60 * 60);
    
    if (hoursSinceLastClaim >= REWARD_COOLDOWN_HOURS) {
      return success(res, {
        canClaim: true
      }, 'Награда доступна!');
    } else {
      // Рассчитываем оставшееся время
      const remainingMinutes = Math.floor((REWARD_COOLDOWN_HOURS * 60) - (hoursSinceLastClaim * 60));
      const hours = Math.floor(remainingMinutes / 60);
      const minutes = remainingMinutes % 60;
      
      return success(res, {
        canClaim: false,
        nextReward: {
          hours,
          minutes,
          timestamp: new Date(lastClaimed.getTime() + (REWARD_COOLDOWN_HOURS * 60 * 60 * 1000)).getTime()
        }
      }, 'Награда пока недоступна');
    }
    
  } catch (error) {
    console.error('Ошибка при проверке статуса награды:', error);
    return next(ApiError.internal('Ошибка сервера при проверке статуса награды'));
  }
};

// Обновление статуса отображения приветственного модального окна
exports.updateWelcomeModalStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    console.log('📤 Backend: Updating welcome modal status for user ID:', userId);
    const user = await User.findByPk(userId);
    
    if (!user) {
      console.log('❌ Backend: User not found for ID:', userId);
      return next(ApiError.notFound('Пользователь не найден'));
    }

    console.log('📋 Backend: Current hasSeenWelcomeModal status:', user.hasSeenWelcomeModal);
    // Устанавливаем флаг в true - пользователь увидел модальное окно
    user.hasSeenWelcomeModal = true;
    await user.save();
    console.log('✅ Backend: Welcome modal status updated to true for user:', userId);
    
    return success(res, {}, 'Статус модального окна обновлен');
  } catch (error) {
    console.error('Ошибка при обновлении статуса модального окна:', error);
    return next(ApiError.internal('Ошибка сервера при обновлении статуса'));
  }
};

// Проверка статуса приветственного модального окна
exports.getWelcomeModalStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    console.log('🔍 Backend: Getting welcome modal status for user ID:', userId);
    const user = await User.findByPk(userId);
    
    if (!user) {
      console.log('❌ Backend: User not found for ID:', userId);
      return next(ApiError.notFound('Пользователь не найден'));
    }

    console.log('📋 Backend: User hasSeenWelcomeModal status:', user.hasSeenWelcomeModal);
    const response = {
      hasSeenWelcomeModal: user.hasSeenWelcomeModal
    };
    console.log('📤 Backend: Sending response:', response);
    return success(res, response, 'Статус модального окна получен успешно');
  } catch (error) {
    console.error('Ошибка при получении статуса модального окна:', error);
    return next(ApiError.internal('Ошибка сервера при получении статуса'));
  }
};

// Обновление статуса возможности получать трейды
exports.updateTradeStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { canReceiveTrades } = req.body;
    
    if (typeof canReceiveTrades !== 'boolean') {
      return next(ApiError.badRequest('Некорректное значение canReceiveTrades'));
    }

    const user = await User.findByPk(userId);
    
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
    }

    user.canReceiveTrades = canReceiveTrades;
    await user.save();
    
    return success(res, {
      canReceiveTrades: user.canReceiveTrades
    }, 'Статус трейдов обновлен');
  } catch (error) {
    console.error('Ошибка при обновлении статуса трейдов:', error);
    return next(ApiError.internal('Ошибка сервера при обновлении статуса трейдов'));
  }
};

// Получение статуса возможности получать трейды
exports.getTradeStatus = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await User.findByPk(userId);
    
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
    }

    return success(res, {
      canReceiveTrades: user.canReceiveTrades
    }, 'Статус трейдов получен успешно');
  } catch (error) {
    console.error('Ошибка при получении статуса трейдов:', error);
    return next(ApiError.internal('Ошибка сервера при получении статуса трейдов'));
  }
};