const { User, Friend } = require('../models');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { getJwtSecret } = require('../utils/jwtHelper');

// Обновление профиля пользователя
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username } = req.body;
    
    // Проверка существования пользователя с таким же username
    if (username) {
      const existingUser = await User.findOne({
        where: {
          [Op.and]: [
            { id: { [Op.ne]: userId } },
            { username }
          ]
        }
      });
      
      if (existingUser) {
        return res.status(400).json({ message: 'Пользователь с таким именем уже существует' });
      }
    }
    
    // Поиск пользователя
    const user = await User.findByPk(userId);
    
    // Обновление полей
    if (username) user.username = username;
    
    // Обработка загрузки аватара
    if (req.file) {
      user.avatar = `/avatars/${req.file.filename}`;
    }
    
    await user.save();
    
    res.status(200).json({
      message: 'Профиль успешно обновлен',
      user: {
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        coins: user.coins,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('Ошибка при обновлении профиля:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении профиля' });
  }
};

// Получение профиля текущего пользователя
exports.getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Поиск пользователя со связанными данными
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password'] }
    });
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    res.status(200).json(user);
  } catch (error) {
    console.error('Ошибка при получении профиля:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении профиля' });
  }
};

// Получение профиля пользователя по ID
exports.getUserProfile = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Поиск пользователя
    const user = await User.findByPk(userId, {
      attributes: ['id', 'username', 'avatar', 'createdAt']
    });
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    res.status(200).json(user);
  } catch (error) {
    console.error('Ошибка при получении профиля пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении профиля пользователя' });
  }
};

// Получение списка друзей
exports.getFriends = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query; // 'accepted', 'pending', 'all'
    
    // Формирование условий поиска
    const whereCondition = {};
    if (status && status !== 'all') {
      whereCondition.status = status;
    }
    
    // Получение исходящих запросов
    const sentRequests = await Friend.findAll({
      where: {
        userId,
        ...whereCondition
      },
      include: [
        {
          model: User,
          as: 'friend',
          attributes: ['id', 'username', 'avatar']
        }
      ]
    });
    
    // Получение входящих запросов
    const receivedRequests = await Friend.findAll({
      where: {
        friendId: userId,
        ...whereCondition
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'avatar']
        }
      ]
    });
    
    // Форматирование данных
    const friends = {
      sent: sentRequests.map(request => ({
        id: request.id,
        status: request.status,
        user: request.friend,
        createdAt: request.createdAt
      })),
      received: receivedRequests.map(request => ({
        id: request.id,
        status: request.status,
        user: request.user,
        createdAt: request.createdAt
      }))
    };
    
    res.status(200).json(friends);
  } catch (error) {
    console.error('Ошибка при получении списка друзей:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении списка друзей' });
  }
};

// Авторизация через Telegram ID
exports.telegramLogin = async (req, res) => {
  try {
    console.log('Попытка авторизации через Telegram:', JSON.stringify(req.body));
    
    // Проверяем структуру входных данных и извлекаем телеграм-данные
    let telegramData;
    
    // Проверка, приходят ли данные как вложенный объект в поле telegramId
    if (req.body.telegramId && typeof req.body.telegramId === 'object') {
      telegramData = req.body.telegramId;
    } else {
      telegramData = req.body;
    }
    
    const { telegramId, username, firstName, lastName, photoUrl, languageCode, isPremium, referralCode } = telegramData;
    
    if (!telegramId) {
      console.log('Ошибка: отсутствует telegramId');
      return res.status(400).json({ message: 'Telegram ID обязателен' });
    }
    
    console.log('Поиск пользователя с telegramId:', telegramId);
    
    try {
      // Ищем пользователя с таким telegramId
      let user = await User.findOne({ where: { telegramId: telegramId.toString() } });
      
      // Если пользователь не найден, создаем нового
      if (!user) {
        console.log('Создание нового пользователя с Telegram ID:', telegramId);
        
        // Формируем уникальное имя пользователя
        const usernameFinal = username || firstName || `user_${telegramId}`;
        
        // Подготавливаем данные для создания пользователя
        const userData = {
          telegramId: telegramId.toString(),
          username: usernameFinal,
        };
        
        // Добавляем дополнительные поля, только если они определены
        if (photoUrl) userData.avatar = photoUrl;
        if (languageCode) userData.language = languageCode;
        
        console.log('Данные для создания пользователя:', userData);
        
        try {
          user = await User.create(userData);
          console.log('Новый пользователь создан:', user.id);
          
          // Обрабатываем реферальный код, если он был передан
          if (referralCode) {
            console.log('Обработка реферального кода для нового пользователя:', referralCode);
            
            try {
              let referrer = null;
              
              // Сначала пытаемся найти пользователя по реферальному коду
              referrer = await User.findOne({ where: { referralCode } });
              
              // Если не найден, пытаемся найти по ID (для обратной совместимости)
              if (!referrer && /^\d+$/.test(referralCode)) {
                console.log('Пытаемся найти пользователя по ID:', referralCode);
                referrer = await User.findByPk(parseInt(referralCode));
              }
              
              if (referrer && referrer.id !== user.id) {
                // Обновляем информацию о новом пользователе
                await user.update({ referredBy: referrer.id });
                
                // Создаем запись о дружбе
                await Friend.create({
                  userId: referrer.id,
                  friendId: user.id,
                  status: 'accepted',
                  isReferral: true
                });
                
                // Создаем обратную запись о дружбе
                await Friend.create({
                  userId: user.id,
                  friendId: referrer.id,
                  status: 'accepted',
                  isReferral: true
                });
                
                console.log(`Реферальная связь установлена: ${user.id} -> ${referrer.id} (${referrer.username})`);
              } else {
                console.log('Реферальный код недействителен или принадлежит самому пользователю');
              }
            } catch (referralError) {
              console.error('Ошибка при обработке реферального кода:', referralError);
              // Не прерываем создание пользователя из-за ошибки реферала
            }
          }
        } catch (createError) {
          console.error('Ошибка при создании пользователя:', createError);
          
          // Если ошибка связана с уникальным ключом, пытаемся найти существующего пользователя
          if (createError.name === 'SequelizeUniqueConstraintError') {
            console.log('Пользователь уже существует, ищем его в базе данных...');
            user = await User.findOne({ where: { telegramId: telegramId.toString() } });
            
            if (!user) {
              console.error('Не удалось найти пользователя после ошибки уникального ключа');
              return res.status(500).json({ message: 'Ошибка при создании пользователя' });
            }
            
            console.log('Найден существующий пользователь:', user.id);
          } else {
            return res.status(500).json({ message: 'Ошибка при создании пользователя', error: createError.message });
          }
        }
      } else {
        // Обновляем данные пользователя при последующих входах
        let needUpdate = false;
        const updateData = {};
        
        // Проверяем, нужно ли обновить имя пользователя
        if (username && user.username !== username) {
          updateData.username = username;
          needUpdate = true;
        }
        
        // Проверяем, нужно ли обновить аватар (только если он был передан)
        if (photoUrl && user.avatar !== photoUrl) {
          updateData.avatar = photoUrl;
          needUpdate = true;
        }
        
        // Проверяем, нужно ли обновить язык
        if (languageCode && user.language !== languageCode) {
          updateData.language = languageCode;
          needUpdate = true;
        }
        
        // Если есть что обновить, делаем это
        if (needUpdate) {
          console.log('Обновление данных пользователя:', updateData);
          try {
            await user.update(updateData);
          } catch (updateError) {
            console.error('Ошибка при обновлении данных пользователя:', updateError);
            // Не прерываем выполнение, продолжаем с имеющимися данными
          }
        }
      }
      
      // Создаем JWT токен
      const token = jwt.sign(
        { id: user.id, telegramId: user.telegramId },
        getJwtSecret(),
        { expiresIn: '30d' }
      );
      
      console.log('Авторизация успешна для пользователя:', user.id);
      
      // Подготавливаем объект с данными пользователя для ответа
      const userData = {
        id: user.id,
        telegramId: user.telegramId,
        username: user.username,
        isAdmin: user.isAdmin,
        coins: user.coins || 0,
        level: user.level || 1,
      };
      
      // Добавляем опциональные поля, только если они есть
      if (user.avatar) userData.avatar = user.avatar;
      if (user.donate_coins !== undefined) userData.donate_coins = user.donate_coins;
      if (user.experience !== undefined) userData.experience = user.experience;
      if (user.language) userData.language = user.language;
      
      // Отправляем токен и данные пользователя
      res.status(200).json({ token, user: userData });
    } catch (error) {
      console.error('Ошибка входа через Telegram:', error);
      res.status(500).json({ message: 'Ошибка сервера при авторизации через Telegram', error: error.message });
    }
  } catch (error) {
    console.error('Ошибка при авторизации через Telegram:', error);
    res.status(500).json({ message: 'Ошибка сервера при авторизации через Telegram', error: error.message });
  }
};

// Проверка существования пользователя с определенным Telegram ID
exports.checkTelegramUser = async (req, res) => {
  try {
    const { telegramId } = req.params;
    
    if (!telegramId) {
      return res.status(400).json({ message: 'Telegram ID обязателен' });
    }
    
    const user = await User.findOne({ 
      where: { telegramId: telegramId.toString() },
      attributes: ['id', 'username', 'avatar'] 
    });
    
    res.status(200).json({
      exists: !!user,
      user: user || null
    });
  } catch (error) {
    console.error('Ошибка при проверке пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера при проверке пользователя' });
  }
};