const { User, Referral, Transaction } = require('../models');
const { Op } = require('sequelize');
const crypto = require('crypto');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

// Генерация уникального реферального кода
const generateReferralCode = async () => {
  console.log('🔄 ReferralController: Начало генерации уникального реферального кода');
  let code;
  let isUnique = false;
  let attempts = 0;
  
  while (!isUnique) {
    attempts++;
    code = crypto.randomBytes(4).toString('hex').toUpperCase();
    console.log(`🎲 ReferralController: Попытка ${attempts}, сгенерирован код:`, code);
    
    const existingUser = await User.findOne({ where: { referralCode: code } });
    if (!existingUser) {
      isUnique = true;
      console.log('✅ ReferralController: Код уникален, генерация завершена');
    } else {
      console.log('⚠️ ReferralController: Код уже существует, генерируем новый');
    }
  }
  
  console.log(`🎯 ReferralController: Финальный код: ${code} (попыток: ${attempts})`);
  return code;
};

// Получение или создание реферального кода пользователя
exports.getReferralCode = async (req, res, next) => {
  console.log('🔗 ReferralController: Запрос реферального кода от пользователя:', req.user.id);
  try {
    const user = await User.findByPk(req.user.id);
    
    if (!user) {
      console.log('❌ ReferralController: Пользователь не найден, ID:', req.user.id);
      return next(ApiError.notFound('Пользователь не найден'));
    }
    
    console.log('👤 ReferralController: Пользователь найден:', user.username, 'текущий код:', user.referralCode || 'отсутствует');
    
    // Если у пользователя нет реферального кода, создаем его
    if (!user.referralCode) {
      console.log('🆕 ReferralController: Создание нового реферального кода для пользователя:', user.id);
      const referralCode = await generateReferralCode();
      await user.update({ referralCode });
      user.referralCode = referralCode;
      console.log('✅ ReferralController: Новый реферальный код создан и сохранен:', referralCode);
    } else {
      console.log('ℹ️ ReferralController: Возвращаем существующий реферальный код:', user.referralCode);
    }
    
    success(res, { referralCode: user.referralCode });
  } catch (error) {
    console.error('❌ ReferralController: Ошибка получения реферального кода:', error);
    next(ApiError.internal('Ошибка сервера'));
  }
};

// Получение статистики рефералов
exports.getReferralStats = async (req, res, next) => {
  console.log('📊 ReferralController: Запрос статистики рефералов от пользователя:', req.user.id);
  try {
    const userId = req.user.id;
    
    // Получаем всех рефералов пользователя
    console.log('🔍 ReferralController: Поиск рефералов для пользователя:', userId);
    const referrals = await Referral.findAll({
      where: { referrerId: userId },
      include: [{
        model: User,
        as: 'referredUser',
        attributes: ['id', 'username', 'avatar', 'coins', 'createdAt']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    console.log('👥 ReferralController: Найдено рефералов:', referrals.length);
    
    // Получаем пользователя с общей статистикой
    const user = await User.findByPk(userId, {
      attributes: ['totalReferralEarnings', 'lastReferralPayoutDate']
    });
    
    // Подсчитываем статистику
    const totalReferrals = referrals.length;
    const activeReferrals = referrals.filter(r => r.status === 'active').length;
    const totalEarnings = user.totalReferralEarnings || 0;
    
    console.log('📈 ReferralController: Статистика - всего рефералов:', totalReferrals, 'активных:', activeReferrals, 'заработано:', totalEarnings);
    
    success(res, {
      totalReferrals,
      activeReferrals,
      totalEarnings,
      lastPayoutDate: user.lastReferralPayoutDate,
      referrals: referrals.map(r => ({
        id: r.id,
        user: r.referredUser,
        status: r.status,
        earnings: r.totalEarnings,
        joinedAt: r.createdAt
      }))
    });
  } catch (error) {
    console.error('❌ ReferralController: Ошибка получения статистики рефералов:', error);
    next(ApiError.internal('Ошибка сервера'));
  }
};

// Обработка реферальной ссылки при регистрации
exports.processReferralCode = async (req, res, next) => {
  console.log('🎯 ReferralController: Обработка реферального кода от пользователя:', req.user.id);
  try {
    const { referralCode } = req.body;
    const userId = req.user.id;
    
    console.log('🔍 ReferralController: Полученный реферальный код:', referralCode);
    
    if (!referralCode) {
      console.log('❌ ReferralController: Реферальный код не указан');
      return next(ApiError.badRequest('Реферальный код не указан'));
    }
    
    // Находим пользователя по реферальному коду
    console.log('👤 ReferralController: Поиск реферера по коду:', referralCode);
    const referrer = await User.findOne({ where: { referralCode } });
    
    if (!referrer) {
      console.log('❌ ReferralController: Реферер не найден по коду:', referralCode);
      return next(ApiError.notFound('Неверный реферальный код'));
    }

    console.log('✅ ReferralController: Реферер найден:', referrer.username, '(ID:', referrer.id, ')');

    if (referrer.id === userId) {
      console.log('⚠️ ReferralController: Попытка использовать собственный реферальный код, пользователь:', userId);
      return next(ApiError.badRequest('Нельзя использовать собственный реферальный код'));
    }
    
    // Проверяем, не использовал ли пользователь уже реферальный код
    console.log('🔍 ReferralController: Проверка существующих рефералов для пользователя:', userId);
    const existingReferral = await Referral.findOne({
      where: { referredUserId: userId }
    });
    
    if (existingReferral) {
      console.log('⚠️ ReferralController: Пользователь уже использовал реферальный код, ID:', userId);
      return next(ApiError.badRequest('Вы уже использовали реферальный код'));
    }
    
    // Создаем запись о реферале
    console.log('📝 ReferralController: Создание записи о реферале - реферер:', referrer.id, 'реферал:', userId);
    await Referral.create({
      referrerId: referrer.id,
      referredUserId: userId,
      status: 'active'
    });
    
    // Обновляем поле referredBy у пользователя
    console.log('🔄 ReferralController: Обновление поля referredBy для пользователя:', userId);
    await User.update(
      { referredBy: referrer.id },
      { where: { id: userId } }
    );
    
    // Даем бонус новому пользователю (например, 50 монет)
    const newUserBonus = 50;
    console.log('💰 ReferralController: Начисление бонуса новому пользователю:', newUserBonus, 'монет, ID:', userId);
    await User.increment('coins', {
      by: newUserBonus,
      where: { id: userId }
    });
    
    // Даем бонус рефереру (например, 100 монет)
    const referrerBonus = 100;
    console.log('💰 ReferralController: Начисление бонуса рефереру:', referrerBonus, 'монет, ID:', referrer.id);
    await User.increment('coins', {
      by: referrerBonus,
      where: { id: referrer.id }
    });
    
    // Создаем транзакции для отслеживания
    console.log('📊 ReferralController: Создание транзакции для нового пользователя');
    await Transaction.create({
      userId: userId,
      type: 'reward',
      amount: newUserBonus,
      description: 'Бонус за использование реферального кода'
    });
    
    console.log('📊 ReferralController: Создание транзакции для реферера');
    await Transaction.create({
      userId: referrer.id,
      type: 'reward',
      amount: referrerBonus,
      description: `Бонус за приглашение пользователя ${req.user.username || userId}`
    });
    
    console.log('✅ ReferralController: Реферальный код успешно обработан, бонусы начислены');
    success(res, {
      success: true,
      message: `Реферальный код применен! Вы получили ${newUserBonus} монет`,
      bonus: newUserBonus
    });
  } catch (error) {
    console.error('❌ ReferralController: Ошибка обработки реферального кода:', error);
    next(ApiError.internal('Ошибка сервера'));
  }
};

// Начисление процентов с активности рефералов (вызывается периодически)
exports.calculateReferralEarnings = async (userId, amount) => {
  console.log('💰 ReferralController: Расчет реферального дохода для пользователя:', userId, 'сумма:', amount);
  try {
    // Находим всех активных рефереров для данного пользователя
    console.log('🔍 ReferralController: Поиск активного реферера для пользователя:', userId);
    const referralRecord = await Referral.findOne({
      where: { 
        referredUserId: userId,
        status: 'active'
      },
      include: [{
        model: User,
        as: 'referrer'
      }]
    });
    
    if (!referralRecord) {
      console.log('ℹ️ ReferralController: Активный реферер не найден для пользователя:', userId);
      return; // Нет реферера
    }
    
    console.log('✅ ReferralController: Найден реферер:', referralRecord.referrer.username, '(ID:', referralRecord.referrerId, ')');
    
    // Рассчитываем 1% от суммы
    const referralEarning = Math.floor(amount * 0.01);
    console.log('🧮 ReferralController: Рассчитанный реферальный доход:', referralEarning, 'монет (1% от', amount, ')');
    
    if (referralEarning > 0) {
      // Начисляем монеты рефереру
      console.log('💰 ReferralController: Начисление монет рефереру:', referralRecord.referrerId, 'сумма:', referralEarning);
      await User.increment('coins', {
        by: referralEarning,
        where: { id: referralRecord.referrerId }
      });
      
      // Обновляем статистику реферала
      console.log('📊 ReferralController: Обновление статистики реферала, ID записи:', referralRecord.id);
      await Referral.increment('totalEarnings', {
        by: referralEarning,
        where: { id: referralRecord.id }
      });
      
      // Обновляем общую статистику пользователя
      console.log('📈 ReferralController: Обновление общей статистики реферера:', referralRecord.referrerId);
      await User.increment('totalReferralEarnings', {
        by: referralEarning,
        where: { id: referralRecord.referrerId }
      });
      
      await User.update(
        { lastReferralPayoutDate: new Date() },
        { where: { id: referralRecord.referrerId } }
      );
      
      // Создаем транзакцию
      console.log('📝 ReferralController: Создание транзакции реферального дохода');
      await Transaction.create({
        userId: referralRecord.referrerId,
        type: 'reward',
        amount: referralEarning,
        description: `Реферальный доход (1% от ${amount} монет)`,
        targetUserId: userId
      });
      
      console.log('✅ ReferralController: Реферальный доход успешно начислен:', referralEarning, 'монет');
    } else {
      console.log('ℹ️ ReferralController: Реферальный доход равен 0, начисление пропущено');
    }
  } catch (error) {
    console.error('❌ ReferralController: Ошибка начисления реферального дохода:', error);
  }
};

// Получение списка друзей (только рефералы) с пагинацией и поиском
exports.getFriends = async (req, res, next) => {
  console.log('👥 ReferralController: Запрос списка друзей от пользователя:', req.user.id);
  try {
    const userId = req.user.id;
    const { limit, offset = 0, search = '' } = req.query;

    console.log('🔍 ReferralController: Параметры запроса - limit:', limit, 'offset:', offset, 'search:', search);

    const whereCondition = {
      referrerId: userId,
    };

    const includeOptions = [{
      model: User,
      as: 'referredUser',
      attributes: ['id', 'username', 'avatar', 'coins', 'level'],
      where: search ? {
        username: {
          [Op.iLike]: `%${search}%`
        }
      } : undefined,
    }];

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

    console.log('📊 ReferralController: Поиск рефералов с параметрами:', findOptions);
    const { count, rows: myReferrals } = await Referral.findAndCountAll(findOptions);

    console.log('👥 ReferralController: Найдено рефералов:', count, 'в текущей выборке:', myReferrals.length);

    // Получаем информацию о том, кто пригласил текущего пользователя
    console.log('🔍 ReferralController: Поиск реферера для текущего пользователя:', userId);
    const myReferrer = await Referral.findOne({
      where: { referredUserId: userId },
      include: [{
        model: User,
        as: 'referrer',
        attributes: ['id', 'username', 'avatar', 'coins', 'level']
      }]
    });

    if (myReferrer) {
      console.log('✅ ReferralController: Найден реферер:', myReferrer.referrer.username, '(ID:', myReferrer.referrer.id, ')');
    } else {
      console.log('ℹ️ ReferralController: Реферер не найден для пользователя:', userId);
    }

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

    console.log('📋 ReferralController: Подготовлен список друзей, количество:', friends.length);

    success(res, {
      friends: friends,
      total: count,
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
    console.error('❌ ReferralController: Ошибка получения списка друзей:', error);
    next(ApiError.internal('Ошибка сервера'));
  }
};

module.exports = exports;