const { UserItem, Item, User, ItemHistory, File, sequelize } = require('../../database');
const logger = require('../../../config/winston').createModuleLogger({ module: 'user' });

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

// Получение инвентаря пользователя по токену
exports.getUserInventory = async (req, res) => {
   try {
     const userId = req.user.id;
     const { type, rarity, equipped } = req.query;
     const where = { userId };
     if (equipped !== undefined) where.isEquipped = equipped === 'true';
     const itemWhere = {};
     if (type) itemWhere.type = type;
     if (rarity) itemWhere.rarity = rarity;
     const userItems = await UserItem.findAll({
       where,
       include: [{ 
         model: Item, 
         where: Object.keys(itemWhere).length > 0 ? itemWhere : undefined, 
         required: true,
         include: [
           { model: File, as: 'modelFile', required: false },
           { model: File, as: 'imageFile', required: false }
         ]
       }],
       order: [['isEquipped', 'DESC'], [Item, 'rarity', 'DESC'], [Item, 'name', 'ASC']]
     });
     
     // Format items with pre-signed URLs
     const formattedUserItems = await Promise.all(userItems.map(async (userItem) => {
       const userItemData = userItem.toJSON();
       if (userItem.Item) {
         userItemData.Item = await formatItemWithUrls(userItem.Item);
       }
       return userItemData;
     }));
     
     res.status(200).json(formattedUserItems);
   } catch (error) {
     logger.error('Ошибка при получении инвентаря:', error);
     res.status(500).json({ message: 'Ошибка сервера при получении инвентаря' });
   }
};

// Получение инвентаря указанного пользователя
exports.getUserInventoryByUser = async (req, res) => {
  try {
    const userId = parseInt(req.params.userId, 10);
    const { type, rarity, equipped } = req.query;
    const where = { userId };
    if (equipped !== undefined) {
      where.isEquipped = equipped === 'true';
    }
    const itemWhere = {};
    if (type) itemWhere.type = type;
    if (rarity) itemWhere.rarity = rarity;
    const userItems = await UserItem.findAll({
      where,
      include: [
        {
          model: Item,
          where: Object.keys(itemWhere).length > 0 ? itemWhere : undefined,
          required: true,
          include: [
            { model: File, as: 'modelFile', required: false },
            { model: File, as: 'imageFile', required: false }
          ]
        }
      ],
      order: [
        ['isEquipped', 'DESC'],
        [Item, 'rarity', 'DESC'],
        [Item, 'name', 'ASC']
      ]
    });
    
    // Format items with pre-signed URLs
    const formattedUserItems = await Promise.all(userItems.map(async (userItem) => {
      const userItemData = userItem.toJSON();
      if (userItem.Item) {
        userItemData.Item = await formatItemWithUrls(userItem.Item);
      }
      return userItemData;
    }));
    
    res.status(200).json(formattedUserItems);
  } catch (error) {
    logger.error('Ошибка при получении инвентаря другого пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении инвентаря пользователя' });
  }
};

// Экипировка/снятие предмета
exports.toggleEquipItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { userItemId } = req.params;
    const { equip } = req.body; // true - экипировать, false - снять
    
    // Проверка существования предмета у пользователя
    const userItem = await UserItem.findOne({
      where: { id: userItemId, userId },
      include: [{
        model: Item,
        include: [
          { model: File, as: 'modelFile', required: false },
          { model: File, as: 'imageFile', required: false }
        ]
      }]
    });
    
    if (!userItem) {
      return res.status(404).json({ message: 'Предмет не найден в инвентаре' });
    }
    
    // Проверка типа слота предмета
    const slot = userItem.Item.slot;
    if (slot === 'none') {
      return res.status(400).json({ message: 'Этот предмет нельзя экипировать' });
    }
    
    // Если экипируем предмет, снимаем ранее экипированные предметы в этом слоте
    if (equip) {
      // Если предмет уже экипирован, выходим
      if (userItem.isEquipped) {
        return res.status(400).json({ message: 'Предмет уже экипирован' });
      }
      
      // Начало транзакции
      const t = await sequelize.transaction();
      
      try {
        // Снятие предметов в том же слоте
        if (slot !== 'full') {
                  // Для обычных слотов снимаем только предметы в том же слоте
                  const equippedItemsInSlot = await UserItem.findAll({
                    where: {
                      userId,
                      isEquipped: true
                    },
                    include: [{ model: Item, where: { slot } }],
                    transaction: t
                  });
                  for (const ui of equippedItemsInSlot) {
                    ui.isEquipped = false;
                    await ui.save({ transaction: t });
                  }
                } else {
          // Для "полных" предметов снимаем все остальные предметы
          await UserItem.update(
            { isEquipped: false },
            { 
              where: { 
                userId,
                isEquipped: true
              },
              transaction: t
            }
          );
        }
        
        // Экипируем нужный предмет
        userItem.isEquipped = true;
        await userItem.save({ transaction: t });
        
        // Создание записи в истории предметов
        await ItemHistory.create({
          itemId: userItem.itemId,
          userId,
          action: 'equip',
          quantity: 1,
          details: `Экипирован предмет ${userItem.Item.name} в слот ${slot}`
        }, { transaction: t });
        
        await t.commit();
      } catch (error) {
        await t.rollback();
        throw error;
      }
    } else {
      // Если снимаем предмет, который не экипирован, выходим
      if (!userItem.isEquipped) {
        return res.status(400).json({ message: 'Предмет не экипирован' });
      }
      
      // Обновляем статус предмета
      userItem.isEquipped = false;
      await userItem.save();
      
      // Создание записи в истории предметов
      await ItemHistory.create({
        itemId: userItem.itemId,
        userId,
        action: 'unequip',
        quantity: 1,
        details: `Снят предмет ${userItem.Item.name} из слота ${slot}`
      });
    }
    
    // Форматируем Item с pre-signed S3 URLs
    const userItemData = userItem.toJSON();
    if (userItem.Item) {
      userItemData.Item = await formatItemWithUrls(userItem.Item);
    }
    
    res.status(200).json({
      message: equip ? 'Предмет успешно экипирован' : 'Предмет снят',
      userItem: userItemData
    });
  } catch (error) {
    logger.error('Ошибка при изменении статуса экипировки предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при изменении статуса экипировки предмета' });
  }
};

// Получение экипированных предметов текущего пользователя (требует аутентификацию)
exports.getCurrentUserEquippedItems = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Получение экипированных предметов по слотам с файлами из S3
    const equippedItems = await UserItem.findAll({
      where: {
        userId,
        isEquipped: true
      },
      include: [{
        model: Item,
        include: [
          { model: File, as: 'modelFile', required: false },
          { model: File, as: 'imageFile', required: false }
        ]
      }]
    });
    
    // Группировка по слотам
    const itemsBySlot = {};
    
    for (const userItem of equippedItems) {
      const item = userItem.Item;
      
      // Форматируем item с pre-signed URLs
      const formattedItem = await formatItemWithUrls(item);
      
      const slot = item.slot;
      if (!itemsBySlot[slot]) {
        itemsBySlot[slot] = [];
      }
      itemsBySlot[slot].push({
        id: userItem.id,
        itemId: item.id,
        name: item.name,
        image: formattedItem.images ? formattedItem.images[0] : null,
        model3d: formattedItem.modelUrl,  // Pre-signed URL из S3
        rarity: item.rarity,
        type: item.type,
        slot: item.slot
      });
    }
    
    res.status(200).json({
      userId,
      username: req.user.username,
      avatar: req.user.avatar,
      equippedItems: itemsBySlot
    });
  } catch (error) {
    logger.error('Ошибка при получении экипированных предметов текущего пользователя:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении экипированных предметов' });
  }
};

// Получение экипированных предметов пользователя (аватар)
exports.getUserEquippedItems = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Проверка существования пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }
    
    // Получение экипированных предметов по слотам с файлами из S3
    const equippedItems = await UserItem.findAll({
      where: {
        userId,
        isEquipped: true
      },
      include: [{
        model: Item,
        include: [
          { model: File, as: 'modelFile' },
          { model: File, as: 'imageFile' }
        ]
      }]
    });
    
    // Группировка по слотам
    const itemsBySlot = {};
    
    for (const userItem of equippedItems) {
      const item = userItem.Item;
      
      // Форматируем item с pre-signed URLs
      const formattedItem = await formatItemWithUrls(item);
      
      const slot = item.slot;
      if (!itemsBySlot[slot]) {
        itemsBySlot[slot] = [];
      }
      itemsBySlot[slot].push({
        id: userItem.id,
        itemId: item.id,
        name: item.name,
        image: formattedItem.images ? formattedItem.images[0] : null,
        model3d: formattedItem.modelUrl,  // Pre-signed URL из S3
        rarity: item.rarity,
        type: item.type,
        slot: item.slot
      });
    }
    
    res.status(200).json({
      userId,
      username: user.username,
      avatar: user.avatar,
      equippedItems: itemsBySlot
    });
  } catch (error) {
    logger.error('Ошибка при получении экипированных предметов:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении экипированных предметов' });
  }
};

// Выбросить предмет из инвентаря
exports.discardItem = async (req, res) => {
  try {
    const userId = req.user.id;
    const { userItemId } = req.params;
    const { quantity } = req.body;
    
    // Проверка существования предмета у пользователя
    const userItem = await UserItem.findOne({
      where: { id: userItemId, userId },
      include: [Item]
    });
    
    if (!userItem) {
      return res.status(404).json({ message: 'Предмет не найден в инвентаре' });
    }
    
    // Проверка количества
    if (!quantity || quantity <= 0 || quantity > userItem.quantity) {
      return res.status(400).json({ message: 'Некорректное количество предметов для выброса' });
    }
    
    // Проверка экипировки
    if (userItem.isEquipped) {
      return res.status(400).json({ message: 'Нельзя выбросить экипированный предмет. Сначала снимите его.' });
    }
    
    // Начало транзакции
    const t = await sequelize.transaction();
    
    try {
      // Обновление количества или удаление предмета
      if (quantity < userItem.quantity) {
        userItem.quantity -= quantity;
        await userItem.save({ transaction: t });
      } else {
        await userItem.destroy({ transaction: t });
      }
      
      // Создание записи в истории предметов
      await ItemHistory.create({
        itemId: userItem.itemId,
        userId,
        action: 'discard',
        quantity,
        details: `Выброшен предмет ${userItem.Item.name} (количество: ${quantity})`
      }, { transaction: t });
      
      await t.commit();
      
      res.status(200).json({
        message: 'Предмет успешно выброшен',
        quantity,
        remaining: userItem.quantity - quantity
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Ошибка при выбросе предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при выбросе предмета' });
  }
};

// Передача предмета другому пользователю
exports.transferItemToUser = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { userItemId } = req.params;
    const { receiverId, quantity } = req.body;
    
    // Проверка существования получателя
    const receiver = await User.findByPk(receiverId);
    if (!receiver) {
      return res.status(404).json({ message: 'Получатель не найден' });
    }
    
    // Проверка существования предмета у отправителя
    const userItem = await UserItem.findOne({
      where: { id: userItemId, userId: senderId },
      include: [Item]
    });
    
    if (!userItem) {
      return res.status(404).json({ message: 'Предмет не найден в вашем инвентаре' });
    }
    
    // Проверка количества
    if (!quantity || quantity <= 0 || quantity > userItem.quantity) {
      return res.status(400).json({ message: 'Некорректное количество предметов для передачи' });
    }
    
    // Проверка экипировки
    if (userItem.isEquipped) {
      return res.status(400).json({ message: 'Нельзя передать экипированный предмет. Сначала снимите его.' });
    }
    
    // Начало транзакции
    const t = await sequelize.transaction();
    
    try {
      // Уменьшение количества у отправителя
      if (quantity < userItem.quantity) {
        userItem.quantity -= quantity;
        await userItem.save({ transaction: t });
      } else {
        await userItem.destroy({ transaction: t });
      }
      
      // Добавление предмета получателю
      let receiverItem = await UserItem.findOne({
        where: {
          userId: receiverId,
          itemId: userItem.itemId
        },
        transaction: t
      });
      
      if (receiverItem) {
        // Если предмет уже есть у получателя, увеличиваем количество
        receiverItem.quantity += quantity;
        await receiverItem.save({ transaction: t });
      } else {
        // Иначе создаем новую запись
        receiverItem = await UserItem.create({
          userId: receiverId,
          itemId: userItem.itemId,
          quantity,
          isEquipped: false
        }, { transaction: t });
      }
      
      // История для отправителя
      await ItemHistory.create({
        itemId: userItem.itemId,
        userId: senderId,
        action: 'transfer_out',
        quantity,
        relatedUserId: receiverId,
        details: `Передача предмета ${userItem.Item.name} пользователю ${receiver.username} (количество: ${quantity})`
      }, { transaction: t });
      
      // История для получателя
      await ItemHistory.create({
        itemId: userItem.itemId,
        userId: receiverId,
        action: 'transfer_in',
        quantity,
        relatedUserId: senderId,
        details: `Получение предмета ${userItem.Item.name} от пользователя ${req.user.username} (количество: ${quantity})`
      }, { transaction: t });
      
      await t.commit();
      
      res.status(200).json({
        message: 'Предмет успешно передан',
        quantity,
        remaining: quantity < userItem.quantity ? userItem.quantity - quantity : 0
      });
    } catch (error) {
      await t.rollback();
      throw error;
    }
  } catch (error) {
    logger.error('Ошибка при передаче предмета:', error);
    res.status(500).json({ message: 'Ошибка сервера при передаче предмета' });
  }
};

// Получение списка доступных 3D-моделей для предзагрузки
exports.getAvailableModels = async (req, res) => {
  try {
    // Базовый список моделей, доступный всем
    const baseModels = [
      { path: '/3D/Scene.glb', type: 'model', priority: 100 }
    ];
    
    // Дополнительные базовые модели и изображения
    const baseImages = [
      { path: '/icons/LoadingLogo.svg', type: 'image', priority: 90 }
    ];
    
    // Начинаем с базовых моделей и изображений
    let allAssets = [...baseModels, ...baseImages];
    
    // Если пользователь авторизован, добавляем модели предметов из его инвентаря
    if (req.user) {
      const userId = req.user.id;
      
      try {
        // Получаем все предметы пользователя с файловыми ассоциациями
        const userItems = await UserItem.findAll({
          where: { userId },
          include: [{ 
            model: Item,
            attributes: ['id', 'name', 'model3d', 'image', 'type', 'rarity'],
            include: [
              { model: File, as: 'modelFile', required: false },
              { model: File, as: 'imageFile', required: false }
            ]
          }],
          limit: 50 // Ограничиваем количество предметов для оптимизации
        });
        
        // Генерируем pre-signed URLs для всех предметов
        const itemsWithUrls = await Promise.all(
          userItems.map(async (ui) => {
            if (!ui.Item) return null;
            
            const formattedItem = await formatItemWithUrls(ui.Item);
            return {
              item: formattedItem,
              isEquipped: ui.isEquipped,
              name: ui.Item.name,
              type: ui.Item.type,
              rarity: ui.Item.rarity
            };
          })
        );
        
        // Фильтруем только те, у которых есть 3D-модели
        const itemsWithModels = itemsWithUrls
          .filter(item => item && item.item && item.item.modelUrl)
          .map(item => ({
            path: item.item.modelUrl,  // Pre-signed S3 URL
            name: item.name,
            type: 'model',
            itemType: item.type,
            rarity: item.rarity,
            // Приоритет: экипированные предметы имеют более высокий приоритет
            priority: item.isEquipped ? 50 : 20
          }));
        
        // Добавляем также изображения предметов для предзагрузки
        const itemImages = itemsWithUrls
          .filter(item => item && item.item && item.item.images && item.item.images.length > 0)
          .map(item => ({
            path: item.item.images[0],  // Pre-signed S3 URL
            name: item.name,
            type: 'image',
            itemType: item.type,
            rarity: item.rarity,
            priority: item.isEquipped ? 45 : 15 // Чуть ниже приоритет, чем у моделей
          }));
        
        // Получаем также предметы, которые могут быть доступны в магазине
        // или иметь высокую популярность для предварительной загрузки
        const popularItems = await Item.findAll({
          where: {
            model3d: {
              [sequelize.Op.ne]: null
            },
            isActive: true
          },
          order: [['popularity', 'DESC']],
          limit: 5,
          attributes: ['id', 'name', 'model3d', 'image', 'type', 'rarity', 'popularity'],
          include: [
            { model: File, as: 'modelFile', required: false },
            { model: File, as: 'imageFile', required: false }
          ]
        }).catch(() => []);
        
        // Генерируем pre-signed URLs для популярных предметов
        const popularItemsWithUrls = await Promise.all(
          popularItems.map(item => formatItemWithUrls(item))
        );
        
        const popularItemsModels = popularItemsWithUrls
          .map(item => {
            const result = [];
            
            // Добавляем модель, если она есть
            if (item.modelUrl) {
              result.push({
                path: item.modelUrl,  // Pre-signed S3 URL
                name: item.name,
                type: 'model',
                itemType: item.type,
                rarity: item.rarity,
                priority: 10 // Низкий приоритет для популярных предметов
              });
            }
            
            // Добавляем изображение, если оно есть
            if (item.images && item.images.length > 0) {
              result.push({
                path: item.images[0],  // Pre-signed S3 URL
                name: item.name,
                type: 'image',
                itemType: item.type,
                rarity: item.rarity,
                priority: 5 // Ещё ниже приоритет для изображений популярных предметов
              });
            }
            
            return result;
          })
          .flat(); // Преобразуем массив массивов в плоский массив
        
        // Объединяем все модели и изображения
        allAssets = [...allAssets, ...itemsWithModels, ...itemImages, ...popularItemsModels];
      } catch (err) {
        logger.error('Ошибка при получении инвентаря пользователя:', err);
        // В случае ошибки просто продолжаем с базовым списком
      }
    }
    
    // Удаляем дубликаты по пути и сортируем по приоритету
    const uniqueAssets = allAssets
      .filter((asset, index, self) => 
        index === self.findIndex(a => a.path === asset.path)
      )
      .sort((a, b) => b.priority - a.priority);
    
    return res.status(200).json({ 
      models: uniqueAssets,
      count: uniqueAssets.length
    });
  } catch (error) {
    logger.error('Ошибка при получении списка 3D-моделей:', error);
    // В случае ошибки возвращаем хотя бы базовый список
    return res.status(200).json({ 
      models: [
        { path: '/3D/Scene.glb', type: 'model', priority: 100 },
        { path: '/icons/LoadingLogo.svg', type: 'image', priority: 90 }
      ],
      error: true,
      message: 'Произошла ошибка при получении полного списка моделей'
    });
  }
}; 