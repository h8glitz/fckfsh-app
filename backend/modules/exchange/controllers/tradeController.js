const {
  Trade,
  TradeItem,
  User,
  UserItem,
  Item,
  ItemHistory,
  File,
  sequelize,
} = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'exchange' });
const { Op } = require('sequelize');
const s3Service = require('../../file-storage/services/S3StorageService');

// Helper function to get full include for trades with images
const getTradeInclude = () => [
  { model: User, as: 'initiator', attributes: ['id', 'username', 'avatar'] },
  { model: User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
  {
    model: TradeItem,
    as: 'TradeItems',
    include: [
      {
        model: UserItem,
        include: [
          {
            model: Item,
            include: [
              {
                model: File,
                as: 'imageFile',
                attributes: ['id', 's3Key', 's3Url', 'mimeType'],
                required: false,
              },
            ],
          },
        ],
      },
    ],
  },
];

// Helper function to map trade with proper image URLs (async for presigned URLs)
const mapTradeWithImages = async (trade) => {
  if (!trade) return null;

  const tradeData = trade.toJSON ? trade.toJSON() : trade;

  if (tradeData.TradeItems && Array.isArray(tradeData.TradeItems)) {
    for (const tradeItem of tradeData.TradeItems) {
      if (tradeItem.UserItem?.Item) {
        const item = tradeItem.UserItem.Item;
        // Generate fresh presigned URL if s3Key exists
        if (item.imageFile?.s3Key) {
          try {
            item.image = await s3Service.getPresignedUrl(item.imageFile.s3Key, 604800); // 7 days
          } catch (err) {
            logger.warn('Failed to generate presigned URL for item:', { itemId: item.id, error: err.message });
            // Fallback to stored URL
            if (item.imageFile?.s3Url) {
              item.image = item.imageFile.s3Url;
            }
          }
        } else if (item.imageFile?.s3Url) {
          item.image = item.imageFile.s3Url;
        }
      }
    }
  }

  return tradeData;
};
const { notifyNewTrade, notifyTradeStatusUpdate } = require('../sockets/tradeSocket');

// Получение всех трейдов пользователя
exports.getUserTrades = async (req, res) => {
  try {
    const userId = req.user.id;
    const trades = await Trade.findAll({
      where: {
        [Op.or]: [{ initiatorId: userId }, { receiverId: userId }],
      },
      include: getTradeInclude(),
      order: [['createdAt', 'DESC']],
    });

    // Map trades with proper image URLs (async)
    const mappedTrades = await Promise.all(trades.map(mapTradeWithImages));
    res.json(mappedTrades);
  } catch (error) {
    logger.error('Ошибка при получении трейдов:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении трейдов' });
  }
};

// Получение конкретного трейда
exports.getTradeById = async (req, res) => {
  try {
    const trade = await Trade.findByPk(req.params.id, {
      include: getTradeInclude(),
    });
    if (!trade) {
      return res.status(404).json({ message: 'Трейд не найден' });
    }
    res.json(await mapTradeWithImages(trade));
  } catch (error) {
    logger.error('Ошибка при получении трейда по ID:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении трейда' });
  }
};

// Создание трейда
exports.createTrade = async (req, res) => {
  const { receiverId, initiatorItems, receiverItems, message } = req.body;
  const initiatorId = req.user.id;
  const idempotencyKey = req.headers['x-idempotency-key'];

  try {
    // Проверяем, может ли получатель принимать трейды
    const receiver = await User.findByPk(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Получатель не найден' });
    }

    if (!receiver.canReceiveTrades) {
      return res
        .status(400)
        .json({ message: 'Этот пользователь отключил возможность получения трейдов' });
    }

    // Проверяем существование и доступность предметов инициатора
    for (const item of initiatorItems) {
      const userItem = await UserItem.findOne({
        where: {
          id: item.userItemId,
          userId: initiatorId,
        },
      });

      if (!userItem) {
        return res.status(404).json({
          message: `Предмет с ID ${item.userItemId} не найден в вашем инвентаре`,
        });
      }

      if (userItem.isEquipped) {
        return res.status(400).json({
          message: 'Вещь экипирована и не может участвовать в обмене',
        });
      }

      if (userItem.quantity < item.quantity) {
        return res.status(400).json({
          message: `Недостаточное количество предмета (требуется: ${item.quantity}, доступно: ${userItem.quantity})`,
        });
      }
    }

    // Проверяем существование и доступность предметов получателя
    for (const item of receiverItems) {
      const userItem = await UserItem.findOne({
        where: {
          id: item.userItemId,
          userId: receiverId,
        },
      });

      if (!userItem) {
        return res.status(404).json({
          message: `Предмет с ID ${item.userItemId} не найден в инвентаре получателя`,
        });
      }

      if (userItem.isEquipped) {
        return res.status(400).json({
          message: 'Предмет в инвентаре получателя экипирован и не может участвовать в обмене',
        });
      }

      if (userItem.quantity < item.quantity) {
        return res.status(400).json({
          message: 'Недостаточное количество предмета у получателя',
        });
      }
    }

    // Проверяем наличие активных трейдов с теми же предметами
    const initiatorItemIds = initiatorItems.map((item) => item.userItemId);
    const receiverItemIds = receiverItems.map((item) => item.userItemId);

    const existingTradeItems = await TradeItem.findAll({
      where: {
        userItemId: [...initiatorItemIds, ...receiverItemIds],
        userId: [initiatorId, receiverId],
      },
      include: [
        {
          model: Trade,
          where: {
            status: 'pending',
          },
        },
      ],
    });

    if (existingTradeItems.length > 0) {
      return res.status(400).json({
        message: 'Некоторые предметы уже участвуют в других активных обменах',
      });
    }

    // Создаем трейд с проверенными данными
    const trade = await sequelize.transaction(async (t) => {
      // ВНУТРИ транзакции проверяем на дубликаты (защита от race condition)
      const recentTrade = await Trade.findOne({
        where: {
          initiatorId,
          receiverId,
          createdAt: {
            [Op.gte]: new Date(Date.now() - 5000), // последние 5 секунд
          },
        },
        order: [['createdAt', 'DESC']],
        lock: t.LOCK.UPDATE, // Блокируем строку
        transaction: t,
      });

      if (recentTrade) {
        // Дубликат обнаружен - откатываем транзакцию
        throw new Error(`DUPLICATE_TRADE:${recentTrade.id}`);
      }

      const newTrade = await Trade.create(
        {
          initiatorId,
          receiverId,
          message,
        },
        { transaction: t }
      );

      const itemsToCreate = [];
      initiatorItems.forEach((item) => {
        itemsToCreate.push({
          tradeId: newTrade.id,
          userItemId: item.userItemId,
          userId: initiatorId,
          quantity: item.quantity,
        });
      });

      receiverItems.forEach((item) => {
        itemsToCreate.push({
          tradeId: newTrade.id,
          userItemId: item.userItemId,
          userId: receiverId,
          quantity: item.quantity,
        });
      });

      await TradeItem.bulkCreate(itemsToCreate, { transaction: t });
      return newTrade;
    });

    const result = await Trade.findByPk(trade.id, {
      include: getTradeInclude(),
    });

    const mappedResult = await mapTradeWithImages(result);

    // Отправляем WebSocket уведомление о новом обмене
    notifyNewTrade(mappedResult);

    res.status(201).json(mappedResult);
  } catch (error) {
    // Если это ошибка дубликата, возвращаем существующий трейд
    if (error.message && error.message.startsWith('DUPLICATE_TRADE:')) {
      const existingTradeId = error.message.split(':')[1];

      try {
        const existingTrade = await Trade.findByPk(existingTradeId, {
          include: getTradeInclude(),
        });

        return res.status(201).json(await mapTradeWithImages(existingTrade));
      } catch (fetchError) {
        logger.error('Ошибка при получении существующего трейда:', fetchError);
      }
    }

    logger.error('Ошибка при создании трейда:', {
      message: error.message,
      stack: error.stack,
      initiatorId: req.user?.id,
      receiverId,
    });
    res.status(500).json({
      message: 'Ошибка сервера при создании трейда',
    });
  }
};

// Принятие трейда
exports.acceptTrade = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const trade = await Trade.findByPk(req.params.id, {
      include: [
        {
          model: TradeItem,
          as: 'TradeItems',
          include: [{ model: UserItem, include: [{ model: Item }] }],
        },
      ],
    });
    if (!trade) {
      await t.rollback();
      return res.status(404).json({ message: 'Трейд не найден' });
    }
    if (trade.receiverId !== req.user.id) {
      await t.rollback();
      return res.status(403).json({ message: 'Нет прав для принятия трейда' });
    }

    // Запрещаем принятие неактивных трейдов
    if (trade.status !== 'pending') {
      await t.rollback();
      return res.status(400).json({ message: 'Нельзя принять трейд со статусом ' + trade.status });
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
        transaction: t,
      });
      if (target) {
        target.quantity += quantity;
        await target.save({ transaction: t });
      } else {
        target = await UserItem.create(
          {
            userId: otherUserId,
            itemId: original.itemId,
            quantity,
            isEquipped: false,
          },
          { transaction: t }
        );
      }
      await ItemHistory.create(
        {
          itemId: original.itemId,
          userId,
          action: 'trade',
          quantity,
          relatedUserId: otherUserId,
          details: 'Обмен предмета',
        },
        { transaction: t }
      );
      await ItemHistory.create(
        {
          itemId: original.itemId,
          userId: otherUserId,
          action: 'trade',
          quantity,
          relatedUserId: userId,
          details: 'Обмен предмета',
        },
        { transaction: t }
      );
    }
    await trade.update({ status: 'accepted', updatedAt: new Date() }, { transaction: t });
    await t.commit();

    // Отправляем WebSocket уведомление об обновлении статуса
    const updatedTrade = await Trade.findByPk(trade.id, {
      include: getTradeInclude(),
    });
    notifyTradeStatusUpdate(await mapTradeWithImages(updatedTrade));

    res.json({ message: 'Трейд принят' });
  } catch (error) {
    await t.rollback();
    logger.error('Ошибка при принятии трейда:', error);
    res.status(500).json({ message: 'Ошибка сервера при принятии трейда' });
  }
};

// Отклонение трейда
exports.rejectTrade = async (req, res) => {
  try {
    const trade = await Trade.findByPk(req.params.id);
    if (!trade) {
      return res.status(404).json({ message: 'Трейд не найден' });
    }
    if (trade.receiverId !== req.user.id) {
      return res.status(403).json({ message: 'Нет прав для отклонения трейда' });
    }

    // Запрещаем отклонение неактивных трейдов
    if (trade.status !== 'pending') {
      return res
        .status(400)
        .json({ message: 'Нельзя отклонить трейд со статусом ' + trade.status });
    }

    await trade.update({ status: 'rejected', updatedAt: new Date() });

    // Отправляем WebSocket уведомление об обновлении статуса
    const updatedTrade = await Trade.findByPk(trade.id, {
      include: [
        { model: User, as: 'initiator', attributes: ['id', 'username', 'avatar'] },
        { model: User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
      ],
    });
    notifyTradeStatusUpdate(updatedTrade);

    res.json({ message: 'Трейд отклонен' });
  } catch (error) {
    logger.error('Ошибка при отклонении трейда:', error);
    res.status(500).json({ message: 'Ошибка сервера при отклонении трейда' });
  }
};

// Отмена трейда
exports.cancelTrade = async (req, res) => {
  try {
    const trade = await Trade.findByPk(req.params.id);
    if (!trade) {
      return res.status(404).json({ message: 'Трейд не найден' });
    }
    if (trade.initiatorId !== req.user.id) {
      return res.status(403).json({ message: 'Нет прав для отмены трейда' });
    }
    await trade.update({ status: 'cancelled', updatedAt: new Date() });

    // Отправляем WebSocket уведомление об обновлении статуса
    const updatedTrade = await Trade.findByPk(trade.id, {
      include: [
        { model: User, as: 'initiator', attributes: ['id', 'username', 'avatar'] },
        { model: User, as: 'receiver', attributes: ['id', 'username', 'avatar'] },
      ],
    });
    notifyTradeStatusUpdate(updatedTrade);

    res.json({ message: 'Трейд отменен' });
  } catch (error) {
    logger.error('Ошибка при отмене трейда:', error);
    res.status(500).json({ message: 'Ошибка сервера при отмене трейда' });
  }
};
