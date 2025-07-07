const { Item, Pack, PackItem, User, UserItem, Transaction, ItemHistory } = require('../models');
const sequelize = require('../config/db');

// Получение всех товаров в магазине
exports.getShopItems = async (req, res) => {
  try {
    const { type, rarity, brandId } = req.query;
    
    // Формирование условий поиска
    const where = { isAvailableInShop: true };
    
    if (type) where.type = type;
    if (rarity) where.rarity = rarity;
    if (brandId) where.brandId = brandId;

    // Получение товаров
    const items = await Item.findAll({
      where,
      order: [
        ['releaseDate', 'DESC'],
        ['price', 'ASC']
      ]
    });

    res.status(200).json(items);
  } catch (error) {
    console.error('Ошибка при получении товаров магазина:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении товаров магазина' });
  }
};

// Получение всех паков в магазине
exports.getShopPacks = async (req, res) => {
  try {
    const { brandId } = req.query;
    
    // Формирование условий поиска
    const where = {};
    if (brandId) where.brandId = brandId;

    // Получение паков с вложенными товарами
    const packs = await Pack.findAll({
      where,
      include: [
        {
          model: PackItem,
          include: [
            {
              model: Item,
              attributes: ['id', 'name', 'image', 'model3d', 'rarity', 'type']
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(packs);
  } catch (error) {
    console.error('Ошибка при получении паков магазина:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении паков магазина' });
  }
};

// Покупка товара
exports.purchaseItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { itemId, quantity, currency } = req.body;
    
    // Определяем тип валюты (по умолчанию - обычные монеты)
    const currencyType = currency || 'coins';
    
    // Проверка существования товара
    const item = await Item.findByPk(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Товар не найден' });
    }

    // Проверка доступности товара в магазине
    if (!item.isAvailableInShop) {
      return res.status(400).json({ message: 'Этот товар недоступен для покупки' });
    }

    // Проверка количества товара для ограниченных товаров
    if (item.isLimited && item.remainingStock < quantity) {
      return res.status(400).json({ message: 'Недостаточно товара в наличии' });
    }

    // Проверка баланса пользователя
    const user = await User.findByPk(userId);
    const totalCost = item.price * quantity;
    
    // Проверяем баланс в зависимости от типа валюты
    if (currencyType === 'coins' && user.coins < totalCost) {
      return res.status(400).json({ message: 'Недостаточно глэмов для покупки' });
    }
    
    if (currencyType === 'donate_coins' && user.donate_coins < totalCost) {
      return res.status(400).json({ message: 'Недостаточно сапфиров для покупки' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Списание монет у пользователя в зависимости от типа валюты
      if (currencyType === 'donate_coins') {
        await user.update({ 
          donate_coins: user.donate_coins - totalCost 
        }, { transaction: t });
      } else {
        await user.update({ 
          coins: user.coins - totalCost 
        }, { transaction: t });
      }
      
      // Создание записи о транзакции
      const newTransaction = await Transaction.create({
        userId,
        type: currencyType === 'donate_coins' ? 'sapphire_purchase' : 'purchase',
        amount: -totalCost,
        itemId: item.id,
        description: `Покупка товара ${item.name} (количество: ${quantity}) за ${currencyType === 'donate_coins' ? 'сапфиры' : 'глэмы'}`
      }, { transaction: t });
      
      // Обновление остатка для ограниченных товаров
      if (item.isLimited) {
        item.remainingStock -= quantity;
        await item.save({ transaction: t });
      }
      
      // Добавление товара в инвентарь пользователя
      let userItem = await UserItem.findOne({
        where: {
          userId,
          itemId
        },
        transaction: t
      });
      
      if (userItem) {
        // Если товар уже есть у пользователя, увеличиваем количество
        userItem.quantity += quantity;
        await userItem.save({ transaction: t });
      } else {
        // Иначе создаем новую запись
        userItem = await UserItem.create({
          userId,
          itemId,
          quantity,
          isEquipped: false
        }, { transaction: t });
      }
      
      // Создание записи в истории предметов
      await ItemHistory.create({
        itemId,
        userId,
        action: 'buy',
        quantity,
        transactionId: newTransaction.id,
        details: `Покупка в магазине за ${totalCost} ${currencyType === 'donate_coins' ? 'сапфиров' : 'монет'}`
      }, { transaction: t });
      
      // Подтверждение транзакции
      await t.commit();
      
      // Отправляем новый баланс в ответе
      const newBalance = currencyType === 'donate_coins' ? user.donate_coins - totalCost : user.coins - totalCost;
      
      res.status(200).json({
        success: true,
        message: 'Товар успешно куплен',
        item,
        userItem,
        transaction: newTransaction,
        newBalance
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при покупке товара:', error);
    res.status(500).json({ success: false, message: 'Ошибка сервера при покупке товара', error: error.message });
  }
};

// Покупка пака
exports.purchasePack = async (req, res) => {
  try {
    const userId = req.user.id;
    const { packId, currency } = req.body;
    
    // Определяем тип валюты (по умолчанию - обычные монеты)
    const currencyType = currency || 'coins';
    
    // Проверка существования пака
    const pack = await Pack.findByPk(packId, {
      include: [
        {
          model: PackItem,
          include: [Item]
        }
      ]
    });
    
    if (!pack) {
      return res.status(404).json({ message: 'Пак не найден' });
    }
    
    // Проверка баланса пользователя
    const user = await User.findByPk(userId);
    
    // Проверяем баланс в зависимости от типа валюты
    if (currencyType === 'coins' && user.coins < pack.price) {
      return res.status(400).json({ message: 'Недостаточно глэмов для покупки пака' });
    }
    
    if (currencyType === 'donate_coins' && user.donate_coins < pack.price) {
      return res.status(400).json({ message: 'Недостаточно сапфиров для покупки пака' });
    }
    
    // Начало транзакции
    const t = await sequelize.transaction();
    
    try {
      // Списание монет/сапфиров у пользователя
      if (currencyType === 'donate_coins') {
        await user.update({
          donate_coins: user.donate_coins - pack.price
        }, { transaction: t });
      } else {
        await user.update({
          coins: user.coins - pack.price
        }, { transaction: t });
      }
      
      // Создание записи о транзакции
      const transaction = await Transaction.create({
        userId,
        type: currencyType === 'donate_coins' ? 'sapphire_purchase' : 'purchase',
        amount: -pack.price,
        description: `Покупка пака ${pack.name} за ${currencyType === 'donate_coins' ? 'сапфиры' : 'глэмы'}`
      }, { transaction: t });
      
      // Получение случайного предмета из пака с учетом вероятности
      const itemsAddedToInventory = [];
      
      // Для каждого PackItem определяем, сколько предметов будет добавлено
      for (const packItem of pack.PackItems) {
        const item = packItem.Item;
        const quantity = packItem.quantity;
        
        // Добавление товара в инвентарь пользователя
        let userItem = await UserItem.findOne({
          where: { userId, itemId: item.id },
          transaction: t
        });
        
        if (userItem) {
          // Если товар уже есть, увеличиваем количество
          userItem.quantity += quantity;
          await userItem.save({ transaction: t });
        } else {
          // Иначе создаем новую запись
          userItem = await UserItem.create({
            userId,
            itemId: item.id,
            quantity,
            isEquipped: false
          }, { transaction: t });
        }
        
        // Создание записи в истории предметов
        await ItemHistory.create({
          itemId: item.id,
          userId,
          action: 'pack_open',
          quantity,
          transactionId: transaction.id,
          details: `Получено из пака ${pack.name} (куплен за ${currencyType === 'donate_coins' ? 'сапфиры' : 'глэмы'})`
        }, { transaction: t });
        
        itemsAddedToInventory.push({
          id: item.id,
          name: item.name,
          image: item.image,
          model3d: item.model3d,
          rarity: item.rarity,
          type: item.type,
          quantity
        });
      }
      
      // Подтверждение транзакции
      await t.commit();
      
      // Отправляем новый баланс в ответе
      const newBalance = currencyType === 'donate_coins' ? user.donate_coins - pack.price : user.coins - pack.price;
      
      res.status(200).json({
        success: true,
        message: 'Пак успешно куплен',
        pack: {
          id: pack.id,
          name: pack.name,
          price: pack.price
        },
        items: itemsAddedToInventory,
        newBalance
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при покупке пака:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Ошибка сервера при покупке пака', 
      error: error.message 
    });
  }
};

// Получение детальной информации о товаре
exports.getItemDetails = async (req, res) => {
  try {
    const { itemId } = req.params;
    
    const item = await Item.findByPk(itemId, {
      include: [
        {
          model: User,
          as: 'owners',
          attributes: ['id', 'username', 'avatar'],
          through: { attributes: ['quantity'] }
        }
      ]
    });
    
    if (!item) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    res.status(200).json(item);
  } catch (error) {
    console.error('Ошибка при получении информации о товаре:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении информации о товаре' });
  }
};

// Добавление товара в магазин (для админов и создателей брендов)
exports.addItemToShop = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      name,
      description,
      image,
      model3d,
      type,
      slot,
      rarity,
      price,
      brandId,
      isLimited,
      totalAvailable
    } = req.body;
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin' && !brandId) {
      return res.status(403).json({ message: 'У вас нет прав для добавления товаров в магазин' });
    }
    
    // Если указан бренд, проверяем права пользователя на этот бренд
    if (brandId) {
      const isBrandMember = await sequelize.models.BrandMember.findOne({
        where: {
          userId,
          brandId,
          role: ['руководитель', 'креативный директор', 'admin']
        }
      });
      
      if (!isBrandMember && user.role !== 'admin') {
        return res.status(403).json({ message: 'У вас нет прав для добавления товаров от имени этого бренда' });
      }
    }
    
    // Создание товара
    const item = await Item.create({
      name,
      description,
      image,
      model3d,
      type,
      slot,
      rarity,
      price,
      brandId,
      isAvailableInShop: true,
      isLimited: isLimited || false,
      totalAvailable: isLimited ? totalAvailable : null,
      remainingStock: isLimited ? totalAvailable : null
    });
    
    res.status(201).json({
      message: 'Товар успешно добавлен в магазин',
      item
    });
  } catch (error) {
    console.error('Ошибка при добавлении товара в магазин:', error);
    res.status(500).json({ message: 'Ошибка сервера при добавлении товара в магазин', error: error.message });
  }
};

// Обновление информации о товаре
exports.updateItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const userId = req.user.id;
    const {
      name,
      description,
      image,
      model3d,
      price,
      isAvailableInShop
    } = req.body;
    
    // Проверка существования товара
    const item = await Item.findByPk(itemId);
    if (!item) {
      return res.status(404).json({ message: 'Товар не найден' });
    }
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin') {
      if (item.brandId) {
        const isBrandMember = await sequelize.models.BrandMember.findOne({
          where: {
            userId,
            brandId: item.brandId,
            role: ['руководитель', 'креативный директор', 'admin']
          }
        });
        
        if (!isBrandMember) {
          return res.status(403).json({ message: 'У вас нет прав для редактирования этого товара' });
        }
      } else {
        return res.status(403).json({ message: 'У вас нет прав для редактирования этого товара' });
      }
    }
    
    // Обновление данных товара
    const updateData = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (image) updateData.image = image;
    if (model3d) updateData.model3d = model3d;
    if (price !== undefined) updateData.price = price;
    if (isAvailableInShop !== undefined) updateData.isAvailableInShop = isAvailableInShop;
    
    await item.update(updateData);
    
    res.status(200).json({
      message: 'Информация о товаре успешно обновлена',
      item
    });
  } catch (error) {
    console.error('Ошибка при обновлении информации о товаре:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении информации о товаре' });
  }
};

// Создание пака
exports.createPack = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      name,
      description,
      image,
      price,
      brandId,
      items // массив {itemId, quantity, dropChance}
    } = req.body;
    
    // Проверка прав доступа
    const user = await User.findByPk(userId);
    if (user.role !== 'admin' && !brandId) {
      return res.status(403).json({ message: 'У вас нет прав для создания паков' });
    }
    
    // Если указан бренд, проверяем права пользователя на этот бренд
    if (brandId) {
      const isBrandMember = await sequelize.models.BrandMember.findOne({
        where: {
          userId,
          brandId,
          role: ['руководитель', 'креативный директор', 'admin']
        }
      });
      
      if (!isBrandMember && user.role !== 'admin') {
        return res.status(403).json({ message: 'У вас нет прав для создания паков от имени этого бренда' });
      }
    }
    
    // Проверка наличия товаров для пака
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Необходимо указать товары для пака' });
    }
    
    // Начало транзакции
    const t = await sequelize.transaction();
    
    try {
      // Создание пака
      const pack = await Pack.create({
        name,
        description,
        image,
        price,
        brandId
      }, { transaction: t });
      
      // Добавление товаров в пак
      for (const item of items) {
        await PackItem.create({
          packId: pack.id,
          itemId: item.itemId,
          quantity: item.quantity || 1,
          dropChance: item.dropChance || 100
        }, { transaction: t });
      }
      
      // Подтверждение транзакции
      await t.commit();
      
      // Получение созданного пака с товарами
      const createdPack = await Pack.findByPk(pack.id, {
        include: [
          {
            model: PackItem,
            include: [
              {
                model: Item,
                attributes: ['id', 'name', 'image', 'rarity', 'type']
              }
            ]
          }
        ]
      });
      
      res.status(201).json({
        message: 'Пак успешно создан',
        pack: createdPack
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при создании пака:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании пака', error: error.message });
  }
};

// Покупка сапфиров за звезды Телеграм
exports.purchaseSapphires = async (req, res) => {
  try {
    const userId = req.user.id;
    const { sapphirePackId } = req.body;
    
    // Маппинг ID сапфиров на количество и цену (звезды Телеграм)
    const sapphirePacks = {
      "s1": { amount: 20, price: 1 },
      "s2": { amount: 50, price: 99 },
      "s3": { amount: 100, price: 159 },
      "s4": { amount: 150, price: 229 },
      "s5": { amount: 200, price: 299 },
      "s6": { amount: 500, price: 499 },
      "s7": { amount: 700, price: 899 },
      "s8": { amount: 1000, price: 899 },
      "s9": { amount: 3000, price: 1999 }
    };
    
    // Проверяем, что такой пак существует
    if (!sapphirePacks[sapphirePackId]) {
      return res.status(404).json({ message: 'Пак сапфиров не найден' });
    }
    
    // Получаем информацию о выбранном паке
    const packInfo = sapphirePacks[sapphirePackId];
    const sapphireAmount = packInfo.amount;
    const starsPrice = packInfo.price;
    
    // Генерируем уникальный payload для идентификации этой покупки
    const payload = `sapphire_purchase_${userId}_${Date.now()}`;
    
    try {
      // Импортируем функцию создания инвойса из telegramBot.js
      const telegramBot = require('../utils/telegramBot');
      
      // Создаем инвойс-ссылку через Telegram Bot API (без привязки к чату)
      const invoiceUrl = await telegramBot.createInvoiceLink(
        `${sapphireAmount} сапфиров`, 
        `Покупка ${sapphireAmount} сапфиров в приложении FCKFSH`,
        payload,
        [{ label: 'Telegram Stars', amount: starsPrice }]
      );
      
      if (!invoiceUrl) {
        throw new Error('Не удалось создать инвойс-ссылку через Telegram Bot API');
      }
      
      // Формируем ответ с данными инвойса
      res.status(200).json({
        invoice: {
          title: `${sapphireAmount} сапфиров`,
          description: `Покупка ${sapphireAmount} сапфиров в приложении FCKFSH`,
          payload,
          price: starsPrice,
          amount: sapphireAmount,
          url: invoiceUrl
        }
      });
      
    } catch (botError) {
      console.error('Ошибка при создании инвойса через Telegram Bot:', botError);
      
      // Для режима разработки: если не удалось создать инвойс через бота,
      // возвращаем заглушку, которая будет обработана на фронтенде
      res.status(200).json({
        invoice: {
          title: `${sapphireAmount} сапфиров`,
          description: `Покупка ${sapphireAmount} сапфиров в приложении FCKFSH`,
          payload,
          price: starsPrice,
          amount: sapphireAmount,
          // Без URL - фронтенд перейдет в режим разработки
          developmentMode: true,
          error: botError.message
        }
      });
    }
  } catch (error) {
    console.error('Ошибка при создании инвойса для покупки сапфиров:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании инвойса', error: error.message });
  }
};

// Вебхук для обработки успешного платежа Telegram Stars
exports.processTelegramPayment = async (req, res) => {
  try {
    console.log('Webhook платежа Telegram Stars получен:', req.body);
    console.log('Headers:', req.headers);
    console.log('Method:', req.method);
    console.log('URL:', req.originalUrl || req.url);
    
    const { telegramPaymentChargeId, payload, sapphirePackId } = req.body;
    
    if (!telegramPaymentChargeId || !payload) {
      console.error('Отсутствуют обязательные параметры для обработки платежа');
      return res.status(400).json({ message: 'Отсутствуют обязательные параметры' });
    }
    
    // Проверяем наличие sapphirePackId, если его нет, ищем его в payload
    let finalSapphirePackId = sapphirePackId;
    
    // Проверяем формат payload: sapphire_purchase_USER_ID_TIMESTAMP или старый формат
    let userId;
    const payloadParts = payload.split('_');
    
    if (payloadParts[0] === 'sapphire' && payloadParts[1] === 'purchase' && payloadParts.length >= 4) {
      // Новый формат payload: sapphire_purchase_USER_ID_TIMESTAMP
      userId = parseInt(payloadParts[2]);
      console.log(`Извлечен userId=${userId} из payload по новому формату`);
    } else {
      // Пытаемся найти ID пользователя в токене авторизации, если он есть
      if (req.user && req.user.id) {
        userId = req.user.id;
        console.log(`Получен userId=${userId} из токена авторизации`);
      } else {
        // Если нет userId, возвращаем ошибку
        console.error('Невозможно определить userId для покупки сапфиров');
        return res.status(400).json({ message: 'Невозможно определить userId для покупки сапфиров' });
      }
    }
    
    console.log(`Обработка платежа для пользователя ID=${userId}, пак=${finalSapphirePackId}`);
    
    // Проверяем существование пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      console.error(`Пользователь с ID=${userId} не найден`);
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    console.log('Текущий баланс пользователя:', {
      coins: user.coins,
      donate_coins: user.donate_coins
    });
    
    // Маппинг ID сапфиров на количество
    const sapphirePacks = {
      "s1": { amount: 20, price: 1 },
      "s2": { amount: 50, price: 99 },
      "s3": { amount: 100, price: 159 },
      "s4": { amount: 150, price: 229 },
      "s5": { amount: 200, price: 299 },
      "s6": { amount: 500, price: 499 },
      "s7": { amount: 700, price: 899 },
      "s8": { amount: 1000, price: 899 },
      "s9": { amount: 3000, price: 1999 }
    };
    
    // Проверяем, что такой пак существует
    if (!sapphirePacks[finalSapphirePackId]) {
      console.error(`Пак сапфиров ${finalSapphirePackId} не найден, проверяем в payload`);
      
      // Если sapphirePackId не указан или неверен, пробуем извлечь его из payload в другом формате
      // Например, если payload содержит информацию о паке или используется другая схема
      if (!finalSapphirePackId) {
        // В нашем тестовом случае берем s1 как запасной вариант
        console.log('Используем пак s1 по умолчанию');
        finalSapphirePackId = 's1';
      }
      
      // Повторная проверка
      if (!sapphirePacks[finalSapphirePackId]) {
        return res.status(404).json({ message: 'Пак сапфиров не найден' });
      }
    }
    
    const sapphireAmount = sapphirePacks[finalSapphirePackId].amount;
    console.log(`Будет начислено ${sapphireAmount} сапфиров`);
    
    // Проверяем, не был ли этот платеж уже обработан
    const existingTransaction = await Transaction.findOne({
      where: { telegramPaymentChargeId }
    });
    
    if (existingTransaction) {
      console.log('Платеж уже был обработан ранее:', existingTransaction.id);
      return res.status(409).json({ 
        message: 'Этот платеж уже был обработан',
        transaction: existingTransaction
      });
    }
    
    // Начало транзакции
    const t = await sequelize.transaction();
    
    try {
      // Начисление сапфиров (donate_coins) пользователю
      const oldDonateCoins = user.donate_coins || 0;
      const newDonateCoins = oldDonateCoins + sapphireAmount;
      
      console.log(`Обновление donate_coins: ${oldDonateCoins} -> ${newDonateCoins}`);
      
      await user.update({
        donate_coins: newDonateCoins
      }, { transaction: t });
      
      // Создание записи о транзакции
      const transaction = await Transaction.create({
        userId,
        type: 'sapphire_purchase',
        amount: sapphireAmount,
        description: `Покупка ${sapphireAmount} сапфиров через Telegram Stars`,
        telegramPaymentChargeId,
        invoicePayload: payload
      }, { transaction: t });
      
      console.log('Транзакция создана с ID:', transaction.id);
      
      // Подтверждение транзакции
      await t.commit();
      console.log('Транзакция подтверждена (commit)');
      
      // Обновляем объект user для корректного ответа
      await user.reload();
      
      console.log('Обновленный баланс после перезагрузки:', {
        coins: user.coins,
        donate_coins: user.donate_coins
      });
      
      // Формируем ответ
      res.status(200).json({
        success: true,
        message: 'Сапфиры успешно куплены',
        sapphires: sapphireAmount,
        currentBalance: {
          coins: user.coins,
          donate_coins: user.donate_coins || 0
        },
        transaction
      });
    } catch (error) {
      // Отмена транзакции в случае ошибки
      await t.rollback();
      console.error('Ошибка при проведении транзакции:', error);
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при обработке платежа:', error);
    res.status(500).json({ message: 'Ошибка сервера при обработке платежа', error: error.message });
  }
};