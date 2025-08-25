const { Trade, TradeItem, User, UserItem, Item, ItemHistory } = require('../models');
const sequelize = require('../config/db');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

// Получение всех трейдов пользователя
exports.getUserTrades = async (req, res, next) => {
  try {
    const userId = req.user.id;
    console.log(`[TRADE] Запрос трейдов пользователя: ${userId}`);
    
    const trades = await Trade.findAll({
      where: {
        [Op.or]: [
          { initiatorId: userId },
          { receiverId: userId }
        ]
      },
      include: [
        { model: User, as: 'initiator', attributes: ['id', 'username', 'avatar'] },
        { model: User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
        {
          model: TradeItem,
          as: 'TradeItems',
          include: [
            {
              model: UserItem,
              include: [{ model: Item }]
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    console.log(`[TRADE] Найдено трейдов для пользователя ${userId}: ${trades.length}`);
    trades.forEach(trade => {
      console.log(`[TRADE] Трейд ID: ${trade.id}, статус: ${trade.status}, инициатор: ${trade.initiatorId}, получатель: ${trade.receiverId}`);
    });
    
    return success(res, trades, 'Трейды получены успешно');
  } catch (error) {
    console.error('Ошибка при получении трейдов:', error);
    return next(ApiError.internal('Ошибка сервера при получении трейдов'));
  }
};

// Получение конкретного трейда
exports.getTradeById = async (req, res, next) => {
  try {
    const tradeId = req.params.id;
    console.log(`[TRADE] Запрос трейда по ID: ${tradeId}`);
    
    const trade = await Trade.findByPk(tradeId, {
      include: [
        { model: User, as: 'initiator', attributes: ['id', 'username', 'avatar'] },
        { model: User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
        { model: TradeItem, as: 'TradeItems' }
      ]
    });
    
    if (!trade) {
      console.log(`[TRADE] Трейд с ID ${tradeId} не найден`);
      return next(ApiError.notFound('Трейд не найден'));
    }
    
    console.log(`[TRADE] Найден трейд ID: ${trade.id}, статус: ${trade.status}, инициатор: ${trade.initiatorId}, получатель: ${trade.receiverId}`);
    return success(res, trade, 'Трейд получен успешно');
  } catch (error) {
    console.error('Ошибка при получении трейда по ID:', error);
    return next(ApiError.internal('Ошибка сервера при получении трейда'));
  }
};

// Создание трейда
exports.createTrade = async (req, res, next) => {
  const { receiverId, initiatorItems, receiverItems, message } = req.body;
  const initiatorId = req.user.id;
  
  console.log(`[TRADE] Создание трейда: инициатор ${initiatorId} -> получатель ${receiverId}`);
  console.log(`[TRADE] Предметы инициатора:`, initiatorItems);
  console.log(`[TRADE] Предметы получателя:`, receiverItems);
  console.log(`[TRADE] Сообщение:`, message);
  
  try {
    // Проверяем, может ли получатель принимать трейды
    console.log(`[TRADE] Поиск получателя с ID: ${receiverId}`);
    const receiver = await User.findByPk(receiverId);
    if (!receiver) {
      console.log(`[TRADE] Получатель с ID ${receiverId} не найден`);
      return next(ApiError.notFound('Получатель не найден'));
    }
    
    console.log(`[TRADE] Получатель найден: ${receiver.username}, canReceiveTrades: ${receiver.canReceiveTrades}`);
    if (!receiver.canReceiveTrades) {
      console.log(`[TRADE] Получатель ${receiverId} отключил возможность получения трейдов`);
      return next(ApiError.badRequest('Этот пользователь отключил возможность получения трейдов'));
    }
    
    // Проверяем существование и доступность предметов инициатора
    console.log(`[TRADE] Проверка предметов инициатора (${initiatorItems.length} предметов)`);
    for (const item of initiatorItems) {
      console.log(`[TRADE] Проверка предмета инициатора: userItemId=${item.userItemId}, quantity=${item.quantity}`);
      const userItem = await UserItem.findOne({
        where: { 
          id: item.userItemId,
          userId: initiatorId
        }
      });
      
      if (!userItem) {
        console.log(`[TRADE] Предмет с ID ${item.userItemId} не найден в инвентаре инициатора`);
        return next(ApiError.notFound(`Предмет с ID ${item.userItemId} не найден в вашем инвентаре`));
      }
      
      console.log(`[TRADE] Найден предмет: ID=${userItem.id}, quantity=${userItem.quantity}, isEquipped=${userItem.isEquipped}`);
      
      if (userItem.isEquipped) {
        console.log(`[TRADE] Предмет ${item.userItemId} экипирован`);
        return next(ApiError.badRequest('Вещь экипирована и не может участвовать в обмене'));
      }
      
      if (userItem.quantity < item.quantity) {
        console.log(`[TRADE] Недостаточное количество предмета ${item.userItemId}: требуется ${item.quantity}, доступно ${userItem.quantity}`);
        return next(ApiError.badRequest(`Недостаточное количество предмета (требуется: ${item.quantity}, доступно: ${userItem.quantity})`));
      }
    }
    
    // Проверяем существование и доступность предметов получателя
    console.log(`[TRADE] Проверка предметов получателя (${receiverItems.length} предметов)`);
    for (const item of receiverItems) {
      console.log(`[TRADE] Проверка предмета получателя: userItemId=${item.userItemId}, quantity=${item.quantity}`);
      const userItem = await UserItem.findOne({
        where: { 
          id: item.userItemId,
          userId: receiverId
        }
      });
      
      if (!userItem) {
        console.log(`[TRADE] Предмет с ID ${item.userItemId} не найден в инвентаре получателя`);
        return next(ApiError.notFound(`Предмет с ID ${item.userItemId} не найден в инвентаре получателя`));
      }
      
      console.log(`[TRADE] Найден предмет получателя: ID=${userItem.id}, quantity=${userItem.quantity}, isEquipped=${userItem.isEquipped}`);
      
      if (userItem.isEquipped) {
        console.log(`[TRADE] Предмет получателя ${item.userItemId} экипирован`);
        return next(ApiError.badRequest('Предмет в инвентаре получателя экипирован и не может участвовать в обмене'));
      }
      
      if (userItem.quantity < item.quantity) {
        console.log(`[TRADE] Недостаточное количество предмета у получателя ${item.userItemId}: требуется ${item.quantity}, доступно ${userItem.quantity}`);
        return next(ApiError.badRequest('Недостаточное количество предмета у получателя'));
      }
    }
    
    // Проверяем наличие активных трейдов с теми же предметами
    const initiatorItemIds = initiatorItems.map(item => item.userItemId);
    const receiverItemIds = receiverItems.map(item => item.userItemId);
    
    const existingTradeItems = await TradeItem.findAll({
      where: {
        userItemId: [...initiatorItemIds, ...receiverItemIds],
        userId: [initiatorId, receiverId]
      },
      include: [{
        model: Trade,
        where: {
          status: 'pending'
        }
      }]
    });
    
    if (existingTradeItems.length > 0) {
      return next(ApiError.badRequest('Некоторые предметы уже участвуют в других активных обменах'));
    }
    
    // Создаем трейд с проверенными данными
    const trade = await sequelize.transaction(async (t) => {
      const newTrade = await Trade.create({
        initiatorId,
        receiverId,
        message
      }, { transaction: t });
      
      const itemsToCreate = [];
      initiatorItems.forEach(item => {
        itemsToCreate.push({
          tradeId: newTrade.id,
          userItemId: item.userItemId,
          userId: initiatorId,
          quantity: item.quantity
        });
      });
      
      receiverItems.forEach(item => {
        itemsToCreate.push({
          tradeId: newTrade.id,
          userItemId: item.userItemId,
          userId: receiverId,
          quantity: item.quantity
        });
      });
      
      await TradeItem.bulkCreate(itemsToCreate, { transaction: t });
      return newTrade;
    });
    
    const result = await Trade.findByPk(trade.id, {
      include: [
        { model: User, as: 'initiator', attributes: ['id', 'username', 'avatar'] },
        { model: User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
        {
          model: TradeItem,
          as: 'TradeItems',
          include: [
            {
              model: UserItem,
              include: [{ model: Item }]
            }
          ]
        }
      ]
    });
    
    return success(res, result, 'Трейд создан успешно');
  } catch (error) {
    console.error('Ошибка при создании трейда:', error);
    return next(ApiError.internal('Ошибка сервера при создании трейда'));
  }
};

// Принятие трейда
exports.acceptTrade = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const trade = await Trade.findByPk(req.params.id, {
      include: [
        {
          model: TradeItem,
          as: 'TradeItems',
          include: [{ model: UserItem, include: [{ model: Item }] }]
        }
      ]
    });
    if (!trade) {
      await t.rollback();
      return next(ApiError.notFound('Трейд не найден'));
    }
    if (trade.receiverId !== req.user.id) {
      await t.rollback();
      return next(ApiError.forbidden('Нет прав для принятия трейда'));
    }

    // Запрещаем принятие неактивных трейдов
    if (trade.status !== 'pending') {
      await t.rollback();
      return next(ApiError.badRequest('Нельзя принять трейд со статусом ' + trade.status));
    }
    for (const ti of trade.TradeItems) {
      const { userItemId, userId, quantity } = ti;
      const original = await UserItem.findByPk(userItemId, { transaction: t });
      if (!original) continue;
      const otherUserId = userId === trade.initiatorId ? trade.receiverId : trade.initiatorId;
      if (original.quantity > quantity) {
        original.quantity -= quantity;
        await original.save({ transaction: t });
      } else {
        await original.destroy({ transaction: t });
      }
      let target = await UserItem.findOne({
        where: { userId: otherUserId, itemId: original.itemId },
        transaction: t
      });
      if (target) {
        target.quantity += quantity;
        await target.save({ transaction: t });
      } else {
        target = await UserItem.create({
          userId: otherUserId,
          itemId: original.itemId,
          quantity,
          isEquipped: false
        }, { transaction: t });
      }
      await ItemHistory.create({
        itemId: original.itemId,
        userId,
        action: 'trade',
        quantity,
        relatedUserId: otherUserId,
        details: `Обмен предмета`
      }, { transaction: t });
      await ItemHistory.create({
        itemId: original.itemId,
        userId: otherUserId,
        action: 'trade',
        quantity,
        relatedUserId: userId,
        details: `Обмен предмета`
      }, { transaction: t });
    }
    await trade.update({ status: 'accepted', updatedAt: new Date() }, { transaction: t });
    await t.commit();
    return success(res, null, 'Трейд принят');
  } catch (error) {
    await t.rollback();
    console.error('Ошибка при принятии трейда:', error);
    return next(ApiError.internal('Ошибка сервера при принятии трейда'));
  }
};

// Отклонение трейда
exports.rejectTrade = async (req, res, next) => {
  try {
    const trade = await Trade.findByPk(req.params.id);
    if (!trade) {
      return next(ApiError.notFound('Трейд не найден'));
    }
    if (trade.receiverId !== req.user.id) {
      return next(ApiError.forbidden('Нет прав для отклонения трейда'));
    }

    // Запрещаем отклонение неактивных трейдов
    if (trade.status !== 'pending') {
      return next(ApiError.badRequest('Нельзя отклонить трейд со статусом ' + trade.status));
    }

    await trade.update({ status: 'rejected', updatedAt: new Date() });
    return success(res, null, 'Трейд отклонен');
  } catch (error) {
    console.error('Ошибка при отклонении трейда:', error);
    return next(ApiError.internal('Ошибка сервера при отклонении трейда'));
  }
};

// Отмена трейда
exports.cancelTrade = async (req, res, next) => {
  try {
    const trade = await Trade.findByPk(req.params.id);
    if (!trade) {
      return next(ApiError.notFound('Трейд не найден'));
    }
    if (trade.initiatorId !== req.user.id) {
      return next(ApiError.forbidden('Нет прав для отмены трейда'));
    }
    await trade.update({ status: 'cancelled', updatedAt: new Date() });
    return success(res, null, 'Трейд отменен');
  } catch (error) {
    console.error('Ошибка при отмене трейда:', error);
    return next(ApiError.internal('Ошибка сервера при отмене трейда'));
  }
};