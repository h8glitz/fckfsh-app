const {
  Item,
  UserItem,
  ItemHistory,
  User,
  Transaction,
  File,
  sequelize,
} = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'item' });
const fs = require('fs');
const path = require('path');
const { calculateReferralEarnings } = require('../../user/controllers/referralController');
const { Op } = require('sequelize');
const S3StorageService = require('../../file-storage/services/S3StorageService');

/**
 * Helper: Format Item with pre-signed URLs
 */
async function formatItemWithUrls(item) {
  const itemData = item.toJSON ? item.toJSON() : item;

  // Generate pre-signed URLs for model and image
  try {
    if (item.getModelPresignedUrl) {
      const modelUrl = await item.getModelPresignedUrl();
      if (modelUrl) {
        itemData.modelUrl = modelUrl;
        itemData.model3d = modelUrl; // Backward compatibility - OVERRIDE old DB path
      }
    }
    if (item.getImagePresignedUrl) {
      const imageUrl = await item.getImagePresignedUrl();
      if (imageUrl) {
        itemData.images = [imageUrl];
        itemData.image = imageUrl; // Backward compatibility - OVERRIDE old DB path
      } else {
        itemData.images = [];
        itemData.image = null;
      }
    }
  } catch (error) {
    logger.error('Error generating pre-signed URLs for item:', item.id, error.message);
  }

  return itemData;
}

/**
 * Helper: Upload file to S3 and create File record
 */
async function uploadToS3(fileBuffer, originalName, category, itemId) {
  const mimeType = originalName.endsWith('.glb')
    ? 'model/gltf-binary'
    : require('mime-types').lookup(originalName) || 'application/octet-stream';

  // Upload to S3
  const { s3Key, size } = await S3StorageService.upload(fileBuffer, {
    category,
    fileName: originalName,
    mimeType,
  });

  // Create File record
  await File.create({
    category,
    originalName,
    storedName: s3Key.split('/').pop(),
    mimeType,
    size,
    s3Key,
    s3Url: null, // No public URL for private buckets
    migratedAt: new Date(),
    s3Verified: true,
    ownerType: 'item',
    ownerId: itemId,
  });

  return s3Key;
}

// Получение всех предметов
exports.getAllItems = async (req, res) => {
  try {
    let { page = 1, limit = 10, search = '', type, rarity, slot, isAvailableInShop } = req.query;
    search = search.trim();
    const offset = (page - 1) * limit;

    const where = {};
    if (type) where.type = type;
    if (rarity) where.rarity = rarity;
    if (slot) where.slot = slot;
    if (isAvailableInShop !== undefined) {
      where.isAvailableInShop = isAvailableInShop === 'true';
    }

    // Добавляем поиск по названию предмета
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }

    const { count, rows: items } = await Item.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
      include: [
        { model: File, as: 'modelFile', required: false },
        { model: File, as: 'imageFile', required: false },
      ],
    });

    // Format items with pre-signed URLs
    const formattedItems = await Promise.all(items.map((item) => formatItemWithUrls(item)));

    res.status(200).json({
      items: formattedItems,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    logger.error('Ошибка при получении предметов:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении предметов' });
  }
};

// Получение предмета по ID
exports.getItemById = async (req, res) => {
  try {
    const { id } = req.params;
    const item = await Item.findByPk(id, {
      include: [
        { model: File, as: 'modelFile', required: false },
        { model: File, as: 'imageFile', required: false },
      ],
    });

    if (!item) {
      return res.status(404).json({ message: 'Предмет не найден' });
    }

    // Format item with pre-signed URLs
    const formattedItem = await formatItemWithUrls(item);

    res.status(200).json(formattedItem);
  } catch (error) {
    logger.error('Ошибка при получении предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении предмета' });
  }
};

// Создание нового предмета
exports.createItem = async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      slot,
      rarity,
      price,
      isAvailableInShop,
      isLimited,
      totalAvailable,
      stats,
    } = req.body;

    // Валидация названия
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ message: 'Название предмета не может быть пустым' });
    }

    if (name.trim().length > 255) {
      return res
        .status(400)
        .json({ message: 'Название предмета не может быть длиннее 255 символов' });
    }

    // Создаем предмет или возвращаем ошибку, если название занято
    const [item, created] = await Item.findOrCreate({
      where: { name: name.trim() },
      defaults: {
        description: description ? description.trim() : null,
        image: null, // Will be set after S3 upload
        model3d: null, // Will be set after S3 upload
        type,
        slot,
        rarity,
        price: parseInt(price, 10) || 0,
        isAvailableInShop: Boolean(isAvailableInShop),
        isLimited: Boolean(isLimited),
        totalAvailable: isLimited ? parseInt(totalAvailable, 10) || null : null,
        remainingStock: isLimited ? parseInt(totalAvailable, 10) || null : null,
        stats: typeof stats === 'string' ? JSON.parse(stats) : stats || {},
      },
    });
    if (!created) {
      return res.status(400).json({ message: 'Предмет с таким названием уже существует' });
    }

    // Upload files to S3
    if (req.files) {
      if (req.files.image && req.files.image[0]) {
        await uploadToS3(
          req.files.image[0].buffer,
          req.files.image[0].originalname,
          'item_images',
          item.id
        );
        // Note: image URL is now stored in File table, accessed via item.imageFile association
      }

      if (req.files.model3d && req.files.model3d[0]) {
        await uploadToS3(
          req.files.model3d[0].buffer,
          req.files.model3d[0].originalname,
          'item_models',
          item.id
        );
        // Note: model URL is now stored in File table, accessed via item.modelFile association
      }
    }

    // Reload item with file associations
    await item.reload({
      include: [
        {
          association: 'imageFile',
          required: false,
        },
        {
          association: 'modelFile',
          required: false,
        },
      ],
    });

    res.status(201).json({
      message: 'Предмет успешно создан',
      item,
    });
  } catch (error) {
    logger.error('Ошибка при создании предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании предмета' });
  }
};

// Обновление предмета
exports.updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      description,
      type,
      slot,
      rarity,
      price,
      isAvailableInShop,
      isLimited,
      totalAvailable,
      remainingStock,
      stats,
    } = req.body;

    // Проверка существования предмета
    const item = await Item.findByPk(id);
    if (!item) {
      return res.status(404).json({ message: 'Предмет не найден' });
    }

    // Обработка загрузки изображения (S3)
    if (req.files && req.files.image && req.files.image[0]) {
      // Delete old image from File table (S3 file will remain for 7 days as per migration policy)
      if (item.image) {
        await File.destroy({
          where: { ownerType: 'item', ownerId: item.id, category: 'item_images' },
        });

        // Remove old local file if exists (backward compatibility)
        const oldImagePath = path.join(__dirname, '../uploads', item.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }

      // Upload new image to S3
      await uploadToS3(
        req.files.image[0].buffer,
        req.files.image[0].originalname,
        'item_images',
        item.id
      );
      // Note: image URL is now stored in File table, accessed via item.imageFile association
    }

    // Обработка загрузки 3D-модели (S3)
    if (req.files && req.files.model3d && req.files.model3d[0]) {
      // Delete old model from File table
      if (item.model3d) {
        await File.destroy({
          where: { ownerType: 'item', ownerId: item.id, category: 'item_models' },
        });

        // Remove old local file if exists (backward compatibility)
        const oldModelPath = path.join(__dirname, '../uploads', item.model3d);
        if (fs.existsSync(oldModelPath)) {
          fs.unlinkSync(oldModelPath);
        }
      }

      // Upload new model to S3
      await uploadToS3(
        req.files.model3d[0].buffer,
        req.files.model3d[0].originalname,
        'item_models',
        item.id
      );
      // Note: model URL is now stored in File table, accessed via item.modelFile association
    }

    // Обновление остальных полей
    if (name) item.name = name;
    if (description) item.description = description;
    if (type) item.type = type;
    if (slot) item.slot = slot;
    if (rarity) item.rarity = rarity;
    if (price !== undefined) item.price = price;
    if (isAvailableInShop !== undefined) item.isAvailableInShop = Boolean(isAvailableInShop);
    if (isLimited !== undefined) item.isLimited = Boolean(isLimited);

    if (isLimited) {
      if (totalAvailable !== undefined) item.totalAvailable = totalAvailable;
      if (remainingStock !== undefined) item.remainingStock = remainingStock;
    } else {
      item.totalAvailable = null;
      item.remainingStock = null;
    }

    if (stats) {
      item.stats = typeof stats === 'string' ? JSON.parse(stats) : stats;
    }

    await item.save();

    res.status(200).json({
      message: 'Предмет успешно обновлен',
      item,
    });
  } catch (error) {
    logger.error('Ошибка при обновлении предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении предмета' });
  }
};

// Удаление предмета
exports.deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    // Проверка существования предмета
    const item = await Item.findByPk(id);
    if (!item) {
      return res.status(404).json({ message: 'Предмет не найден' });
    }

    // Удаление файлов из S3 и File table
    const files = await File.findAll({
      where: { ownerType: 'item', ownerId: item.id },
    });

    for (const file of files) {
      if (file.s3Key) {
        try {
          await S3StorageService.delete(file.s3Key);
        } catch (error) {
          logger.error(`Failed to delete S3 file: ${file.s3Key}`, error);
        }
      }
      await file.destroy();
    }

    // Удаление старых локальных файлов (backward compatibility)
    if (item.image) {
      const imagePath = path.join(__dirname, '../uploads', item.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    if (item.model3d) {
      const modelPath = path.join(__dirname, '../uploads', item.model3d);
      if (fs.existsSync(modelPath)) {
        fs.unlinkSync(modelPath);
      }
    }

    // Удаление предмета
    await item.destroy();

    res.status(200).json({ message: 'Предмет успешно удален' });
  } catch (error) {
    logger.error('Ошибка при удалении предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении предмета' });
  }
};

// Покупка предмета пользователем
exports.buyItem = async (req, res) => {
  try {
    const { itemId, quantity = 1, currency = 'coins' } = req.body;
    const userId = req.user.id;

    // Проверка существования предмета в магазине
    const { Shop } = require('../modules/database');
    const shopItem = await Shop.findOne({
      where: { itemId },
      include: [{ model: Item, as: 'item' }],
    });

    if (!shopItem) {
      return res.status(404).json({ message: 'Предмет не найден в магазине' });
    }

    const item = shopItem.item;
    if (!item) {
      return res.status(404).json({ message: 'Предмет не найден' });
    }

    // Проверка соответствия валюты
    if (shopItem.priceType !== currency) {
      return res.status(400).json({ message: 'Неверная валюта для покупки этого предмета' });
    }

    // Проверка ограниченной доступности
    if (item.isLimited && item.remainingStock < quantity) {
      return res.status(400).json({ message: 'Недостаточно товара в наличии' });
    }

    // Получение пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Проверка достаточности средств в зависимости от валюты
    const totalCost = shopItem.price * quantity;
    let currencyField, currencyName;

    if (currency === 'donate_coins') {
      currencyField = 'donate_coins';
      currencyName = 'сапфиров';
      if (user.donate_coins < totalCost) {
        return res.status(400).json({ message: 'Недостаточно сапфиров для покупки' });
      }
    } else {
      currencyField = 'coins';
      currencyName = 'глэмов';
      if (user.coins < totalCost) {
        return res.status(400).json({ message: 'Недостаточно глэмов для покупки' });
      }
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Уменьшение количества доступных предметов, если они ограничены
      if (item.isLimited) {
        item.remainingStock -= quantity;
        await item.save({ transaction: t });
      }

      // Списание валюты с пользователя
      user[currencyField] -= totalCost;
      await user.save({ transaction: t });

      // Проверка, есть ли уже такой предмет у пользователя
      let userItem = await UserItem.findOne({
        where: {
          userId,
          itemId,
        },
        transaction: t,
      });

      // Если предмет уже есть, увеличиваем количество
      if (userItem) {
        userItem.quantity += quantity;
        await userItem.save({ transaction: t });
      } else {
        // Иначе создаем новую запись
        userItem = await UserItem.create(
          {
            userId,
            itemId,
            quantity,
          },
          { transaction: t }
        );
      }

      // Создание записи о транзакции
      const transaction = await Transaction.create(
        {
          userId,
          type: 'purchase',
          amount: totalCost,
          itemId,
          description: `Покупка предмета "${item.name}" (${quantity} шт.) за ${totalCost} ${currencyName}`,
        },
        { transaction: t }
      );

      // Логирование действия
      await ItemHistory.create(
        {
          itemId,
          userId,
          action: 'buy',
          quantity,
          details: `Покупка в магазине за ${totalCost} ${currencyName}`,
          transactionId: transaction.id,
        },
        { transaction: t }
      );

      // Подтверждение транзакции
      await t.commit();

      // Начисляем реферальный доход (1% от потраченной суммы)
      await calculateReferralEarnings(userId, totalCost);

      res.status(200).json({
        message: 'Предмет успешно куплен',
        userItem,
        transaction,
        newBalance: user[currencyField],
      });
    } catch (error) {
      // Откат транзакции в случае ошибки
      await t.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Ошибка при покупке предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при покупке предмета' });
  }
};

// Получение предметов пользователя (инвентарь)
exports.getUserItems = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type, slot, equipped } = req.query;

    const where = { userId };

    if (equipped !== undefined) {
      where.isEquipped = equipped === 'true';
    }

    const include = [
      {
        model: Item,
        include: [
          {
            model: Brand,
            attributes: ['id', 'name', 'logo'],
          },
          { model: File, as: 'modelFile', required: false },
          { model: File, as: 'imageFile', required: false },
        ],
      },
    ];

    if (type || slot) {
      include[0].where = {};
      if (type) include[0].where.type = type;
      if (slot) include[0].where.slot = slot;
    }

    const userItems = await UserItem.findAll({
      where,
      include,
      order: [['acquiredAt', 'DESC']],
    });

    // Преобразование результатов для более удобного использования на клиенте с pre-signed URLs
    const formattedItems = await Promise.all(
      userItems.map(async (userItem) => {
        let itemData = userItem.Item;
        if (userItem.Item) {
          itemData = await formatItemWithUrls(userItem.Item);
        }

        return {
          id: userItem.id,
          itemId: userItem.itemId,
          isEquipped: userItem.isEquipped,
          quantity: userItem.quantity,
          acquiredAt: userItem.acquiredAt,
          item: itemData,
        };
      })
    );

    res.status(200).json(formattedItems);
  } catch (error) {
    logger.error('Ошибка при получении предметов пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении предметов пользователя' });
  }
};

// Экипировка/снятие предмета
exports.toggleEquipItem = async (req, res) => {
  try {
    const { userItemId } = req.params;
    const { equip } = req.body;
    const userId = req.user.id;

    // Проверка существования предмета у пользователя
    const userItem = await UserItem.findOne({
      where: {
        id: userItemId,
        userId,
      },
      include: [Item],
    });

    if (!userItem) {
      return res.status(404).json({ message: 'Предмет не найден в вашем инвентаре' });
    }

    // Если надеваем предмет, проверяем, не надет ли уже другой предмет в этот слот
    if (equip && userItem.Item.slot !== 'none') {
      // Получаем все экипированные предметы пользователя в этом слоте
      const equippedItems = await UserItem.findAll({
        where: {
          userId,
          isEquipped: true,
        },
        include: [
          {
            model: Item,
            where: {
              slot: userItem.Item.slot,
            },
          },
        ],
      });

      // Если уже есть надетый предмет в этом слоте, снимаем его
      for (const item of equippedItems) {
        item.isEquipped = false;
        await item.save();

        // Логируем снятие предмета
        await ItemHistory.create({
          itemId: item.itemId,
          userId,
          action: 'unequip',
          details: `Автоматически снят при экипировке другого предмета в слот ${userItem.Item.slot}`,
        });
      }
    }

    // Обновляем статус экипировки
    userItem.isEquipped = equip;
    await userItem.save();

    // Логируем действие
    await ItemHistory.create({
      itemId: userItem.itemId,
      userId,
      action: equip ? 'equip' : 'unequip',
      details: equip ? `Предмет экипирован в слот ${userItem.Item.slot}` : 'Предмет снят',
    });

    res.status(200).json({
      message: equip ? 'Предмет успешно экипирован' : 'Предмет успешно снят',
      userItem,
    });
  } catch (error) {
    logger.error('Ошибка при экипировке/снятии предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при экипировке/снятии предмета' });
  }
};

// Получение экипированных предметов пользователя
exports.getEquippedItems = async (req, res) => {
  try {
    const userId = req.params.userId || req.user.id;

    // Проверка существования пользователя
    const user = await User.findByPk(userId, {
      attributes: ['id', 'username', 'avatar'],
    });

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Получение экипированных предметов
    const equippedItems = await UserItem.findAll({
      where: {
        userId,
        isEquipped: true,
      },
      include: [
        {
          model: Item,
          include: [
            {
              model: Brand,
              attributes: ['id', 'name', 'logo'],
            },
          ],
        },
      ],
    });

    // Группировка предметов по слотам для удобства использования на клиенте
    const itemsBySlot = {};
    equippedItems.forEach((userItem) => {
      const slot = userItem.Item.slot;
      if (!itemsBySlot[slot]) {
        itemsBySlot[slot] = [];
      }
      itemsBySlot[slot].push({
        id: userItem.id,
        itemId: userItem.itemId,
        item: userItem.Item,
      });
    });

    res.status(200).json({
      user,
      equippedItems: itemsBySlot,
    });
  } catch (error) {
    logger.error('Ошибка при получении экипированных предметов:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении экипированных предметов' });
  }
};

// Получение истории действий с предметом
exports.getItemHistory = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { userId } = req.query;

    const where = { itemId };
    if (userId) where.userId = userId;

    const history = await ItemHistory.findAll({
      where,
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'avatar'],
        },
        {
          model: Item,
          attributes: ['id', 'name', 'image', 'type', 'rarity'],
        },
        {
          model: Transaction,
          attributes: ['id', 'type', 'amount', 'description'],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json(history);
  } catch (error) {
    logger.error('Ошибка при получении истории предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении истории предмета' });
  }
};

// Выдача предмета пользователю (admin)
exports.giveItemToUser = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { itemId, username, quantity = 1 } = req.body;

    // Находим пользователя по нику
    const user = await User.findOne({
      where: { username },
      transaction: t,
    });

    if (!user) {
      await t.rollback();
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Находим предмет
    const item = await Item.findByPk(itemId, { transaction: t });
    if (!item) {
      await t.rollback();
      return res.status(404).json({ message: 'Предмет не найден' });
    }

    // Проверяем, есть ли у пользователя уже такой предмет
    let userItem = await UserItem.findOne({
      where: {
        userId: user.id,
        itemId,
      },
      transaction: t,
    });

    // Если предмет уже есть, увеличиваем количество
    if (userItem) {
      userItem.quantity += parseInt(quantity, 10);
      await userItem.save({ transaction: t });
    } else {
      // Если предмета нет, создаем новую запись
      userItem = await UserItem.create(
        {
          userId: user.id,
          itemId,
          quantity: parseInt(quantity, 10),
          isEquipped: false,
        },
        { transaction: t }
      );
    }

    // Создаем запись в истории предметов
    await ItemHistory.create(
      {
        itemId,
        userId: user.id,
        action: 'acquire',
        quantity: parseInt(quantity, 10),
        details: `Предмет выдан администратором (${req.user.username})`,
      },
      { transaction: t }
    );

    await t.commit();

    res.status(200).json({
      message: `Предмет успешно выдан пользователю ${username}`,
      userItem,
    });
  } catch (error) {
    await t.rollback();
    logger.error('Ошибка при выдаче предмета пользователю:', error);
    res.status(500).json({ message: 'Ошибка сервера при выдаче предмета' });
  }
};
