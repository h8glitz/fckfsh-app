const { User, Friend } = require('../models');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { getJwtSecret } = require('../utils/jwtHelper');

// Вспомогательные функции
const createUserResponse = (user) => {
  const userData = {
    id: user.id,
    telegramId: user.telegramId,
    username: user.username,
    role: user.role,
    role: user.role || 'user',
    coins: user.coins || 0,
    level: user.level || 1
  };
  
  // Добавляем опциональные поля
  if (user.avatar) userData.avatar = user.avatar;
  if (user.donate_coins !== undefined) userData.donate_coins = user.donate_coins;
  if (user.experience !== undefined) userData.experience = user.experience;
  if (user.language) userData.language = user.language;
  
  return userData;
};

const handleReferral = async (user, referralCode) => {
  if (!referralCode) {
    console.log('Реферальный код не указан для пользователя:', user.id);
    return;
  }
  
  console.log(`Обработка реферального кода "${referralCode}" для пользователя ${user.id}`);
  
  try {
    // Проверяем, не был ли пользователь уже приглашен
    if (user.referredBy) {
      console.log(`Пользователь ${user.id} уже был приглашен пользователем ${user.referredBy}`);
      return;
    }
    
    // Находим пользователя по реферальному коду
    let referrer = await User.findOne({ where: { referralCode } });
    
    // Обратная совместимость - поиск по ID
    if (!referrer && /^\d+$/.test(referralCode)) {
      console.log('Поиск реферера по ID:', referralCode);
      referrer = await User.findByPk(parseInt(referralCode));
    }
    
    if (referrer) {
      console.log(`Найден реферер: ${referrer.id} (${referrer.username})`);
      
      // Проверяем, что пользователь не пытается пригласить сам себя
      if (referrer.id === user.id) {
        console.log(`Пользователь ${user.id} пытается пригласить сам себя`);
        return;
      }
      
      // Обновляем информацию о новом пользователе
      await user.update({ referredBy: referrer.id });
      
      // Создаем двустороннюю связь
      await Promise.all([
        Friend.create({ userId: referrer.id, friendId: user.id, status: 'accepted', isReferral: true }),
        Friend.create({ userId: user.id, friendId: referrer.id, status: 'accepted', isReferral: true })
      ]);
      
      console.log(`Реферальная связь успешно создана: ${user.id} -> ${referrer.id}`);
    } else {
      console.log(`Реферер не найден по коду: ${referralCode}`);
    }
  } catch (error) {
    console.error('Ошибка реферальной системы:', error);
  }
};

// Обновление профиля
exports.updateProfile = async (req, res) => {
  try {
    const { username } = req.body;
    const user = await User.findByPk(req.user.id);
    
    if (username && username !== user.username) {
      const existingUser = await User.findOne({
        where: { username, id: { [Op.ne]: user.id } }
      });
      
      if (existingUser) {
        return res.status(400).json({ message: 'Пользователь с таким именем уже существует' });
      }
      
      user.username = username;
    }
    
    if (req.file) {
      user.avatar = `/avatars/${req.file.filename}`;
    }
    
    await user.save();
    
    res.json({
      message: 'Профиль обновлен',
      user: createUserResponse(user)
    });
  } catch (error) {
    console.error('Ошибка обновления профиля:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение профиля
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение профиля по ID
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.userId, {
      attributes: ['id', 'username', 'avatar', 'createdAt']
    });
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Ошибка получения профиля пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Получение друзей
exports.getFriends = async (req, res) => {
  try {
    const { status } = req.query;
    const whereCondition = status && status !== 'all' ? { status } : {};
    
    const [sentRequests, receivedRequests] = await Promise.all([
      Friend.findAll({
        where: { userId: req.user.id, ...whereCondition },
        include: [{ model: User, as: 'friend', attributes: ['id', 'username', 'avatar'] }]
      }),
      Friend.findAll({
        where: { friendId: req.user.id, ...whereCondition },
        include: [{ model: User, as: 'user', attributes: ['id', 'username', 'avatar'] }]
      })
    ]);
    
    res.json({
      sent: sentRequests.map(req => ({ id: req.id, status: req.status, user: req.friend, createdAt: req.createdAt })),
      received: receivedRequests.map(req => ({ id: req.id, status: req.status, user: req.user, createdAt: req.createdAt }))
    });
  } catch (error) {
    console.error('Ошибка получения друзей:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Авторизация через Telegram
exports.telegramLogin = async (req, res) => {
  try {
    // Извлекаем данные (поддержка разных форматов)
    const telegramData = req.body.telegramId && typeof req.body.telegramId === 'object' 
      ? req.body.telegramId 
      : req.body;
    
    const { telegramId, username, firstName, photoUrl, languageCode, referralCode, platform, isIOS } = telegramData;
    
    if (!telegramId) {
      return res.status(400).json({ message: 'Telegram ID обязателен' });
    }
    
    // Логируем информацию о платформе
    if (platform || isIOS !== undefined) {
      console.log(`Авторизация с платформы: ${platform}, iOS: ${isIOS}`);
    }
    
    // Логируем реферальный код
    if (referralCode) {
      console.log(`Получен реферальный код при авторизации: ${referralCode}`);
    }
    
    let user = await User.findOne({ where: { telegramId: telegramId.toString() } });
    let isNewReferral = false; // Флаг для отслеживания новой реферальной связи
    
    if (!user) {
      // Создание нового пользователя
      const userData = {
        telegramId: telegramId.toString(),
        username: username || firstName || `user_${telegramId}`
      };
      
      if (photoUrl) userData.avatar = photoUrl;
      if (languageCode) userData.language = languageCode;
      
      try {
        console.log('Создание нового пользователя:', userData);
        user = await User.create(userData);
        
        if (referralCode) {
          console.log('Обработка реферального кода для нового пользователя:', referralCode);
          await handleReferral(user, referralCode);
          isNewReferral = true; // Устанавливаем флаг, что это новая реферальная связь
        }
        
        console.log('Новый пользователь создан:', user.id);
      } catch (createError) {
        if (createError.name === 'SequelizeUniqueConstraintError') {
          console.error('Ошибка уникальности при создании пользователя:', createError.message);
          user = await User.findOne({ where: { telegramId: telegramId.toString() } });
          if (!user) {
            return res.status(500).json({ message: 'Ошибка создания пользователя' });
          }
        } else {
          console.error('Ошибка при создании пользователя:', createError);
          return res.status(500).json({ message: 'Ошибка создания пользователя' });
        }
      }
    } else {
      console.log('Найден существующий пользователь:', user.id);
      
      // Если у существующего пользователя еще нет реферера, и передан реферальный код
      if (referralCode && !user.referredBy) {
        console.log('Обработка реферального кода для существующего пользователя без реферера:', referralCode);
        await handleReferral(user, referralCode);
        isNewReferral = true; // Устанавливаем флаг, что это новая реферальная связь
      }
      
      // Обновление существующего пользователя
      const updateData = {};
      
      if (username && user.username !== username) updateData.username = username;
      if (photoUrl && user.avatar !== photoUrl) updateData.avatar = photoUrl;
      if (languageCode && user.language !== languageCode) updateData.language = languageCode;
      
      if (Object.keys(updateData).length > 0) {
        console.log('Обновление данных пользователя:', updateData);
        await user.update(updateData).catch(err => console.error('Ошибка при обновлении пользователя:', err));
      }
    }
    
    // Создание токена
    const token = jwt.sign(
      { id: user.id, telegramId: user.telegramId },
      getJwtSecret(),
      { expiresIn: '30d' }
    );
    
    res.json({ 
      token, 
      user: createUserResponse(user),
      isNewReferral // Добавляем флаг в ответ
    });
  } catch (error) {
    console.error('Ошибка авторизации Telegram:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};

// Проверка существования пользователя по Telegram ID
exports.checkTelegramUser = async (req, res) => {
  try {
    const { telegramId } = req.body;
    
    if (!telegramId) {
      return res.status(400).json({ message: 'Telegram ID обязателен' });
    }
    
    const user = await User.findOne({ 
      where: { telegramId: telegramId.toString() },
      attributes: ['id', 'telegramId', 'username', 'avatar', 'role', 'coins', 'level', 'donate_coins', 'experience', 'language']
    });
    
    res.json(user ? { exists: true, user: createUserResponse(user) } : { exists: false });
  } catch (error) {
    console.error('Ошибка проверки пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера' });
  }
};