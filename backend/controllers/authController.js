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
  console.log('🎁 HandleReferral: Начало обработки реферального кода для пользователя:', user.id);
  
  if (!referralCode) {
    console.log('ℹ️ HandleReferral: Реферальный код отсутствует');
    return;
  }
  
  console.log('🔍 HandleReferral: Обработка реферального кода:', referralCode);
  
  try {
    let referrer = await User.findOne({ where: { referralCode } });
    console.log('👤 HandleReferral: Поиск реферера по коду:', referrer ? `найден (ID: ${referrer.id})` : 'не найден');
    
    // Обратная совместимость - поиск по ID
    if (!referrer && /^\d+$/.test(referralCode)) {
      console.log('🔄 HandleReferral: Попытка поиска реферера по ID (обратная совместимость)');
      referrer = await User.findByPk(parseInt(referralCode));
      console.log('👤 HandleReferral: Поиск по ID:', referrer ? `найден (ID: ${referrer.id})` : 'не найден');
    }
    
    if (referrer && referrer.id !== user.id) {
      console.log('✅ HandleReferral: Реферер найден и валиден, проверяем существующие рефералы');
      // Проверяем, не использовал ли пользователь уже реферальный код
      const existingReferral = await Referral.findOne({
        where: { referredUserId: user.id }
      });
      
      if (!existingReferral) {
        console.log('💰 HandleReferral: Создание новой реферальной связи и начисление бонусов');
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
        
        console.log(`🎉 HandleReferral: Бонусы начислены - новому пользователю: ${newUserBonus}, рефереру: ${referrerBonus}`);
      } else {
        console.log('⚠️ HandleReferral: Пользователь уже использовал реферальный код ранее');
      }
    } else if (referrer && referrer.id === user.id) {
      console.log('🚫 HandleReferral: Попытка использовать собственный реферальный код');
    } else {
      console.log('❌ HandleReferral: Реферер не найден');
    }
  } catch (error) {
    console.error('❌ HandleReferral: Ошибка при обработке реферального кода:', error);
  }
};

// Обновление профиля
exports.updateProfile = async (req, res, next) => {
  try {
    console.log('📝 UpdateProfile: Запрос обновления профиля пользователя ID:', req.user.id);
    console.log('📋 UpdateProfile: Данные для обновления:', req.body);
    const { username } = req.body;
    const user = await User.findByPk(req.user.id);
    
    if (username && username !== user.username) {
      console.log('🔍 UpdateProfile: Проверка уникальности имени пользователя:', username);
      const existingUser = await User.findOne({
        where: { username, id: { [Op.ne]: user.id } }
      });
      
      if (existingUser) {
        console.log('❌ UpdateProfile: Имя пользователя уже занято:', username);
        return next(ApiError.badRequest('Пользователь с таким именем уже существует'));
      }
      
      console.log('✅ UpdateProfile: Имя пользователя доступно, обновляем');
      user.username = username;
    }
    
    if (req.file) {
      console.log('🖼️ UpdateProfile: Обновление аватара:', req.file.filename);
      user.avatar = `/avatars/${req.file.filename}`;
    }
    
    console.log('💾 UpdateProfile: Сохранение изменений профиля');
    await user.save();
    
    console.log('✅ UpdateProfile: Профиль успешно обновлен для пользователя:', user.username, '(ID:', user.id, ')');
    return success(res, {
      user: createUserResponse(user)
    }, 'Профиль обновлен');
  } catch (error) {
    console.error('❌ UpdateProfile: Ошибка обновления профиля:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Получение профиля
exports.getProfile = async (req, res, next) => {
  try {
    console.log('👤 GetProfile: Запрос профиля пользователя ID:', req.user.id);
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      console.log('❌ GetProfile: Пользователь не найден в БД, ID:', req.user.id);
      return next(ApiError.notFound('Пользователь не найден'));
    }
    
    // Проверяем, истек ли срок бана
    if (user.isBanned && user.banExpiresAt && new Date() > new Date(user.banExpiresAt)) {
      console.log('🔓 GetProfile: Автоматическая разблокировка пользователя:', user.id);
      await user.update({
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null,
        banExpiresAt: null,
      });
      console.log(`✅ GetProfile: Пользователь ${user.username} (ID: ${user.id}) автоматически разблокирован.`);
    }

    console.log('✅ GetProfile: Профиль успешно получен для пользователя:', user.username, '(ID:', user.id, ')');
    return success(res, createUserResponse(user));
  } catch (error) {
    console.error('❌ GetProfile: Ошибка получения профиля:', error);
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
    console.log('🚀 TelegramLogin: Начало процесса авторизации через Telegram');
    console.log('📥 TelegramLogin: Полученные данные запроса:', JSON.stringify(req.body, null, 2));
    
    // Извлекаем данные (поддержка разных форматов)
    const telegramData = req.body.telegramId && typeof req.body.telegramId === 'object' 
      ? req.body.telegramId 
      : req.body;
    
    const { telegramId, username, firstName, photoUrl, languageCode, referralCode } = telegramData;
    
    console.log('📋 TelegramLogin: Извлеченные данные авторизации:', { telegramId, username, firstName, photoUrl, languageCode, referralCode });
    
    if (!telegramId) {
      console.log('❌ TelegramLogin: Telegram ID отсутствует');
      return next(ApiError.badRequest('Telegram ID обязателен'));
    }
    
    console.log('🔍 TelegramLogin: Поиск пользователя с Telegram ID:', telegramId);
    let user = await User.findOne({ where: { telegramId: telegramId.toString() } });
    
    if (!user) {
      console.log('👤 TelegramLogin: Пользователь не найден, создаем нового');
      // Создание нового пользователя
      const userData = {
        telegramId: telegramId.toString(),
        username: username || firstName || `user_${telegramId}`
      };
      
      if (photoUrl) userData.avatar = photoUrl;
      if (languageCode) userData.language = languageCode;
      
      console.log('📝 TelegramLogin: Данные для создания пользователя:', userData);
      
      try {
        user = await User.create(userData);
        console.log('✅ TelegramLogin: Новый пользователь создан:', user.id, user.username);
        await handleReferral(user, referralCode);
        console.log('🎁 TelegramLogin: Обработка реферальной системы завершена');
      } catch (createError) {
        console.error('❌ TelegramLogin: Ошибка создания пользователя:', createError.message);
        if (createError.name === 'SequelizeUniqueConstraintError') {
          console.log('🔄 TelegramLogin: Конфликт уникальности, повторный поиск пользователя');
          user = await User.findOne({ where: { telegramId: telegramId.toString() } });
          if (!user) {
            console.log('❌ TelegramLogin: Пользователь все еще не найден после конфликта');
            return next(ApiError.internal('Ошибка создания пользователя'));
          }
          console.log('✅ TelegramLogin: Пользователь найден после конфликта:', user.id);
        } else {
          return next(ApiError.internal('Ошибка создания пользователя'));
        }
      }
    } else {
      console.log('🔄 TelegramLogin: Пользователь найден, проверяем обновления:', user.id, user.username);
      // Обновление существующего пользователя
      const updateData = {};
      
      if (username && user.username !== username) updateData.username = username;
      if (photoUrl && user.avatar !== photoUrl) updateData.avatar = photoUrl;
      if (languageCode && user.language !== languageCode) updateData.language = languageCode;
      
      if (Object.keys(updateData).length > 0) {
        console.log('📝 TelegramLogin: Обновляем данные пользователя:', updateData);
        await user.update(updateData).catch(console.error);
        console.log('✅ TelegramLogin: Данные пользователя обновлены');
      } else {
        console.log('ℹ️ TelegramLogin: Обновление данных не требуется');
      }
    }
    
    // Создание токена
    console.log('🔐 TelegramLogin: Создание JWT токена для пользователя:', user.id);
    const token = jwt.sign(
      { id: user.id, telegramId: user.telegramId },
      getJwtSecret(),
      { expiresIn: '30d' }
    );
    console.log('✅ TelegramLogin: JWT токен создан:', token.substring(0, 20) + '...');
    
    // Проверяем, истек ли срок бана при авторизации
    if (user.isBanned && user.banExpiresAt && new Date() > new Date(user.banExpiresAt)) {
      console.log('🔓 TelegramLogin: Автоматическая разблокировка пользователя:', user.id);
      await user.update({
        isBanned: false,
        banReason: null,
        bannedAt: null,
        bannedBy: null,
        banExpiresAt: null,
      });
    }

    console.log('🎉 TelegramLogin: Авторизация успешно завершена для пользователя:', user.id);
    return success(res, { token, user: createUserResponse(user) });
  } catch (error) {
    console.error('❌ TelegramLogin: Ошибка авторизации Telegram:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};

// Проверка существования пользователя по Telegram ID
exports.checkTelegramUser = async (req, res, next) => {
  try {
    console.log('🔍 CheckTelegramUser: Проверка существования пользователя');
    const { telegramId } = req.body;
    console.log('📋 CheckTelegramUser: Telegram ID для проверки:', telegramId);
    
    if (!telegramId) {
      console.log('❌ CheckTelegramUser: Telegram ID отсутствует');
      return next(ApiError.badRequest('Telegram ID обязателен'));
    }
    
    console.log('🔍 CheckTelegramUser: Поиск пользователя в БД с ID:', telegramId);
    const user = await User.findOne({
      where: { telegramId: telegramId.toString() },
      attributes: ['id', 'telegramId', 'username', 'avatar', 'role', 'coins', 'level', 'donate_coins', 'experience', 'language', 'isBanned', 'banReason', 'bannedAt', 'banExpiresAt']
    });
    
    if (user) {
      console.log('✅ CheckTelegramUser: Пользователь найден:', user.username, '(ID:', user.id, ')');
      
      // Проверяем, истек ли срок бана при проверке пользователя
      if (user.isBanned && user.banExpiresAt && new Date() > new Date(user.banExpiresAt)) {
        console.log('🔓 CheckTelegramUser: Автоматическая разблокировка пользователя:', user.id);
        await user.update({
          isBanned: false,
          banReason: null,
          bannedAt: null,
          bannedBy: null,
          banExpiresAt: null,
        });
        console.log(`✅ CheckTelegramUser: Пользователь ${user.username} (ID: ${user.id}) автоматически разблокирован при проверке.`);
      }
      
      console.log('📤 CheckTelegramUser: Возвращаем данные существующего пользователя');
      return success(res, { exists: true, user: createUserResponse(user) });
    } else {
      console.log('❌ CheckTelegramUser: Пользователь не найден');
      return success(res, { exists: false });
    }
  } catch (error) {
    console.error('❌ CheckTelegramUser: Ошибка проверки пользователя:', error);
    return next(ApiError.internal('Ошибка сервера'));
  }
};