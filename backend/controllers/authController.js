const { User, Referral } = require('../models');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { getJwtSecret } = require('../utils/jwtHelper');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

// Вспомогательные функции
const createUserResponse = (user) => {
  const userData = {
    id: user.id,
    telegramId: user.telegramId,
    username: user.username,
    role: user.role,
    role: user.role || 'user',
    coins: user.coins || 0,
    level: user.level || 1,
    isBanned: user.isBanned || false,
    banReason: user.banReason || null,
    bannedAt: user.bannedAt || null,
    banExpiresAt: user.banExpiresAt || null,
  };
  
  // Добавляем опциональные поля
  if (user.avatar) userData.avatar = user.avatar;
  if (user.donate_coins !== undefined) userData.donate_coins = user.donate_coins;
  if (user.experience !== undefined) userData.experience = user.experience;
  if (user.language) userData.language = user.language;
  
  return userData;
};

const handleReferral = async (user, referralCode) => {
  console.log('handleReferral вызвана с параметрами:', { userId: user.id, username: user.username, referralCode });
  
  if (!referralCode) {
    console.log('Реферальный код отсутствует, пропускаем обработку');
    return;
  }
  
  try {
    let referrer = await User.findOne({ where: { referralCode } });
    
    // Обратная совместимость - поиск по ID
    if (!referrer && /^\d+$/.test(referralCode)) {
      referrer = await User.findByPk(parseInt(referralCode));
    }
    
    if (referrer && referrer.id !== user.id) {
      // Проверяем, не использовал ли пользователь уже реферальный код
      const existingReferral = await Referral.findOne({
        where: { referredUserId: user.id }
      });
      
      if (!existingReferral) {
        await user.update({ referredBy: referrer.id });
        
        // Создаем запись о реферале
        await Referral.create({
          referrerId: referrer.id,
          referredUserId: user.id,
          status: 'active'
        });
        
        // Даем бонусы
        const newUserBonus = 50;
        const referrerBonus = 100;
        
        await Promise.all([
          User.increment('coins', { by: newUserBonus, where: { id: user.id } }),
          User.increment('coins', { by: referrerBonus, where: { id: referrer.id } })
        ]);
        
        console.log(`Реферальная связь создана: ${user.id} -> ${referrer.id}`);
      }
    }
  } catch (error) {
    console.error('Ошибка реферальной системы:', error);
  }
};

// Обновление профиля
exports.updateProfile = async (req, res, next) => {
  try {
    const { username } = req.body;
    const user = await User.findByPk(req.user.id);
    
    if (username && username !== user.username) {
      const existingUser = await User.findOne({
        where: { username, id: { [Op.ne]: user.id } }
      });
      
      if (existingUser) {
        return next(ApiError.badRequest('Пользователь с таким именем уже существует'));
      }
      
      user.username = username;
    }
    
    if (req.file) {
      user.avatar = `/avatars/${req.file.filename}`;
    }
    
    await user.save();
    
    return success(res, {
      user: createUserResponse(user)
    }, 'Профиль обновлен');
  } catch (error) {
    console.error('Ошибка обновления профиля:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Получение профиля
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
    }
    
    // Проверяем, истек ли срок бана
    if (user.isBanned && user.banExpiresAt && new Date() > new Date(user.banExpiresAt)) {
      await user.update({
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null,
        banExpiresAt: null,
      });
      console.log(`Пользователь ${user.username} (ID: ${user.id}) автоматически разблокирован.`);
    }

    return success(res, createUserResponse(user));
  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Получение профиля по ID
exports.getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.userId, {
      attributes: ['id', 'username', 'avatar', 'createdAt']
    });
    
    if (!user) {
      return next(ApiError.notFound('Пользователь не найден'));
    }
    
    return success(res, user);
  } catch (error) {
    console.error('Ошибка получения профиля пользователя:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Получение друзей (теперь только рефералы)
exports.getFriends = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Получаем рефералов пользователя
    const myReferrals = await Referral.findAll({
      where: { referrerId: userId },
      include: [{
        model: User,
        as: 'referredUser',
        attributes: ['id', 'username', 'avatar', 'coins', 'level']
      }]
    });
    
    // Получаем информацию о том, кто пригласил текущего пользователя
    const myReferrer = await Referral.findOne({
      where: { referredUserId: userId },
      include: [{
        model: User,
        as: 'referrer',
        attributes: ['id', 'username', 'avatar', 'coins', 'level']
      }]
    });
    
    const friends = myReferrals.map(r => ({
      id: r.referredUser.id,
      username: r.referredUser.username,
      avatar: r.referredUser.avatar,
      coins: r.referredUser.coins,
      level: r.referredUser.level,
      isReferral: true,
      joinedAt: r.createdAt,
      potentialBonus: r.totalEarnings || 0
    }));
    
    return success(res, {
      friends: friends,
      referrer: myReferrer ? {
        id: myReferrer.referrer.id,
        username: myReferrer.referrer.username,
        avatar: myReferrer.referrer.avatar,
        coins: myReferrer.referrer.coins,
        level: myReferrer.referrer.level
      } : null,
      hasReferrals: friends.length > 0
    });
  } catch (error) {
    console.error('Ошибка получения друзей:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Авторизация через Telegram
exports.telegramLogin = async (req, res, next) => {
  try {
    // Извлекаем данные (поддержка разных форматов)
    const telegramData = req.body.telegramId && typeof req.body.telegramId === 'object' 
      ? req.body.telegramId 
      : req.body;
    
    const { telegramId, username, firstName, photoUrl, languageCode, referralCode } = telegramData;
    
    console.log('Данные авторизации:', { telegramId, username, firstName, photoUrl, languageCode, referralCode });
    
    if (!telegramId) {
      return next(ApiError.badRequest('Telegram ID обязателен'));
    }
    
    let user = await User.findOne({ where: { telegramId: telegramId.toString() } });
    
    if (!user) {
      // Создание нового пользователя
      const userData = {
        telegramId: telegramId.toString(),
        username: username || firstName || `user_${telegramId}`
      };
      
      if (photoUrl) userData.avatar = photoUrl;
      if (languageCode) userData.language = languageCode;
      
      try {
        user = await User.create(userData);
        await handleReferral(user, referralCode);
        console.log('Новый пользователь создан:', user.id);
      } catch (createError) {
        if (createError.name === 'SequelizeUniqueConstraintError') {
          user = await User.findOne({ where: { telegramId: telegramId.toString() } });
          if (!user) {
            return next(ApiError.internal('Ошибка создания пользователя'));
          }
        } else {
          return next(ApiError.internal('Ошибка создания пользователя'));
        }
      }
    } else {
      // Обновление существующего пользователя
      const updateData = {};
      
      if (username && user.username !== username) updateData.username = username;
      if (photoUrl && user.avatar !== photoUrl) updateData.avatar = photoUrl;
      if (languageCode && user.language !== languageCode) updateData.language = languageCode;
      
      if (Object.keys(updateData).length > 0) {
        await user.update(updateData).catch(console.error);
      }
    }
    
    // Создание токена
    const token = jwt.sign(
      { id: user.id, telegramId: user.telegramId },
      getJwtSecret(),
      { expiresIn: '30d' }
    );
    
    // Проверяем, истек ли срок бана при авторизации
    if (user.isBanned && user.banExpiresAt && new Date() > new Date(user.banExpiresAt)) {
      await user.update({
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null,
        banExpiresAt: null,
      });
      console.log(`Пользователь ${user.username} (ID: ${user.id}) автоматически разблокирован при входе.`);
    }

    return success(res, { token, user: createUserResponse(user) });
  } catch (error) {
    console.error('Ошибка авторизации Telegram:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Проверка существования пользователя по Telegram ID
exports.checkTelegramUser = async (req, res, next) => {
  try {
    const { telegramId } = req.body;
    
    if (!telegramId) {
      return next(ApiError.badRequest('Telegram ID обязателен'));
    }
    
    const user = await User.findOne({
      where: { telegramId: telegramId.toString() },
      attributes: ['id', 'telegramId', 'username', 'avatar', 'role', 'coins', 'level', 'donate_coins', 'experience', 'language', 'isBanned', 'banReason', 'bannedAt', 'banExpiresAt']
    });
    
    // Проверяем, истек ли срок бана при проверке пользователя
    if (user && user.isBanned && user.banExpiresAt && new Date() > new Date(user.banExpiresAt)) {
      await user.update({
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null,
        banExpiresAt: null,
      });
      console.log(`Пользователь ${user.username} (ID: ${user.id}) автоматически разблокирован при проверке.`);
    }

    return success(res, user ? { exists: true, user: createUserResponse(user) } : { exists: false });
  } catch (error) {
    console.error('Ошибка проверки пользователя:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};