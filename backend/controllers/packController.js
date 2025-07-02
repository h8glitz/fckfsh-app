const { Pack, PackItem, Item, User, Brand, Transaction, UserItem, ItemHistory, sequelize } = require('../models');
const fs = require('fs');
const path = require('path');

// Получение всех паков
exports.getAllPacks = async (req, res) => {
  try {
    const { brandId, isAvailable } = req.query;
    const where = {};
    
    if (brandId) where.brandId = brandId;
    if (isAvailable !== undefined) {
      where.isAvailable = isAvailable === 'true';
    }

    // Добавляем условие для текущей даты между датами начала и конца продаж
    const now = new Date();
    where.startSalesDate = { $lte: now };
    where.endSalesDate = { $or: [{ $gte: now }, { $eq: null }] };

    const packs = await Pack.findAll({
      where,
      include: [
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        },
        {
          model: Item,
          attributes: ['id', 'name', 'image', 'rarity', 'type', 'slot'],
          through: {
            attributes: ['quantity']
          }
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.status(200).json(packs);
  } catch (error) {
    console.error('Ошибка при получении паков:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении паков' });
  }
};

// Получение пака по ID
exports.getPackById = async (req, res) => {
  try {
    const { id } = req.params;
    const pack = await Pack.findByPk(id, {
      include: [
        {
          model: Brand,
          attributes: ['id', 'name', 'logo']
        },
        {
          model: Item,
          include: [
            {
              model: Brand,
              attributes: ['id', 'name', 'logo']
            }
          ],
          through: {
            attributes: ['quantity']
          }
        }
      ]
    });

    if (!pack) {
      return res.status(404).json({ message: 'Пак не найден' });
    }

    res.status(200).json(pack);
  } catch (error) {
    console.error('Ошибка при получении пака:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении пака' });
  }
};

// Создание нового пака
exports.createPack = async (req, res) => {
  try {
    const { 
      name, 
      description, 
      price, 
      originalPrice,
      discount,
      rarity,
      brandId,
      isAvailable,
      isLimited,
      totalAvailable,
      startSalesDate,
      endSalesDate,
      items // массив объектов { itemId, quantity }
    } = req.body;
    
    let image = null;

    // Обработка загрузки изображения
    if (req.file) {
      image = `/packs/${req.file.filename}`;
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
        originalPrice: originalPrice || price,
        discount: discount || 0,
        rarity,
        brandId,
        isAvailable: Boolean(isAvailable !== undefined ? isAvailable : true),
        isLimited: Boolean(isLimited),
        totalAvailable: isLimited ? totalAvailable : null,
        remainingStock: isLimited ? totalAvailable : null,
        startSalesDate: startSalesDate ? new Date(startSalesDate) : new Date(),
        endSalesDate: endSalesDate ? new Date(endSalesDate) : null
      }, { transaction: t });

      // Если переданы предметы для пака, добавляем их
      if (items && Array.isArray(items)) {
        const packItems = [];
        for (const item of items) {
          // Проверка существования предмета
          const existingItem = await Item.findByPk(item.itemId);
          if (!existingItem) {
            throw new Error(`Предмет с ID ${item.itemId} не найден`);
          }

          packItems.push({
            packId: pack.id,
            itemId: item.itemId,
            quantity: item.quantity || 1
          });
        }

        // Добавление предметов в пак
        if (packItems.length > 0) {
          await PackItem.bulkCreate(packItems, { transaction: t });
        }
      }

      // Подтверждение транзакции
      await t.commit();

      // Получаем созданный пак с информацией о предметах
      const createdPack = await Pack.findByPk(pack.id, {
        include: [
          {
            model: Brand,
            attributes: ['id', 'name', 'logo']
          },
          {
            model: Item,
            attributes: ['id', 'name', 'image', 'rarity', 'type'],
            through: {
              attributes: ['quantity']
            }
          }
        ]
      });

      res.status(201).json({
        message: 'Пак успешно создан',
        pack: createdPack
      });
    } catch (error) {
      // Откат транзакции в случае ошибки
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при создании пака:', error);
    res.status(500).json({ message: 'Ошибка сервера при создании пака', error: error.message });
  }
};

// Обновление пака
exports.updatePack = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      description, 
      price, 
      originalPrice,
      discount,
      rarity,
      brandId,
      isAvailable,
      isLimited,
      totalAvailable,
      remainingStock,
      startSalesDate,
      endSalesDate,
      items // массив объектов { itemId, quantity }
    } = req.body;

    // Проверка существования пака
    const pack = await Pack.findByPk(id);
    if (!pack) {
      return res.status(404).json({ message: 'Пак не найден' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Обработка загрузки изображения
      if (req.file) {
        // Удаление старого изображения, если оно есть
        if (pack.image) {
          const oldImagePath = path.join(__dirname, '../uploads', pack.image);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
        
        pack.image = `/packs/${req.file.filename}`;
      }

      // Обновление полей пака
      if (name) pack.name = name;
      if (description) pack.description = description;
      if (price !== undefined) pack.price = price;
      if (originalPrice !== undefined) pack.originalPrice = originalPrice;
      if (discount !== undefined) pack.discount = discount;
      if (rarity) pack.rarity = rarity;
      if (brandId) pack.brandId = brandId;
      if (isAvailable !== undefined) pack.isAvailable = Boolean(isAvailable);
      if (isLimited !== undefined) pack.isLimited = Boolean(isLimited);
      
      if (pack.isLimited) {
        if (totalAvailable !== undefined) pack.totalAvailable = totalAvailable;
        if (remainingStock !== undefined) pack.remainingStock = remainingStock;
      } else {
        pack.totalAvailable = null;
        pack.remainingStock = null;
      }
      
      if (startSalesDate) pack.startSalesDate = new Date(startSalesDate);
      if (endSalesDate) pack.endSalesDate = new Date(endSalesDate);
      
      await pack.save({ transaction: t });

      // Если переданы предметы для пака, обновляем их
      if (items && Array.isArray(items)) {
        // Удаляем все текущие предметы пака
        await PackItem.destroy({
          where: { packId: pack.id },
          transaction: t
        });

        // Добавляем новые предметы
        const packItems = [];
        for (const item of items) {
          // Проверка существования предмета
          const existingItem = await Item.findByPk(item.itemId);
          if (!existingItem) {
            throw new Error(`Предмет с ID ${item.itemId} не найден`);
          }

          packItems.push({
            packId: pack.id,
            itemId: item.itemId,
            quantity: item.quantity || 1
          });
        }

        // Добавление предметов в пак
        if (packItems.length > 0) {
          await PackItem.bulkCreate(packItems, { transaction: t });
        }
      }

      // Подтверждение транзакции
      await t.commit();

      // Получаем обновленный пак с информацией о предметах
      const updatedPack = await Pack.findByPk(pack.id, {
        include: [
          {
            model: Brand,
            attributes: ['id', 'name', 'logo']
          },
          {
            model: Item,
            attributes: ['id', 'name', 'image', 'rarity', 'type'],
            through: {
              attributes: ['quantity']
            }
          }
        ]
      });

      res.status(200).json({
        message: 'Пак успешно обновлен',
        pack: updatedPack
      });
    } catch (error) {
      // Откат транзакции в случае ошибки
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при обновлении пака:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении пака', error: error.message });
  }
};

// Удаление пака
exports.deletePack = async (req, res) => {
  try {
    const { id } = req.params;

    // Проверка существования пака
    const pack = await Pack.findByPk(id);
    if (!pack) {
      return res.status(404).json({ message: 'Пак не найден' });
    }

    // Удаление файла изображения
    if (pack.image) {
      const imagePath = path.join(__dirname, '../uploads', pack.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    // Удаляем связи с предметами (каскадное удаление через внешний ключ)
    await PackItem.destroy({
      where: { packId: pack.id }
    });

    // Удаление пака
    await pack.destroy();

    res.status(200).json({ message: 'Пак успешно удален' });
  } catch (error) {
    console.error('Ошибка при удалении пака:', error);
    res.status(500).json({ message: 'Ошибка сервера при удалении пака' });
  }
};

// Покупка пака пользователем
exports.buyPack = async (req, res) => {
  try {
    const { packId } = req.body;
    const userId = req.user.id;

    // Проверка существования пака
    const pack = await Pack.findByPk(packId, {
      include: [
        {
          model: Item,
          through: {
            attributes: ['quantity']
          }
        }
      ]
    });

    if (!pack) {
      return res.status(404).json({ message: 'Пак не найден' });
    }

    // Проверка доступности пака
    if (!pack.isAvailable) {
      return res.status(400).json({ message: 'Этот пак недоступен для покупки' });
    }

    // Проверка даты доступности
    const now = new Date();
    if (pack.startSalesDate > now || (pack.endSalesDate && pack.endSalesDate < now)) {
      return res.status(400).json({ message: 'Пак недоступен для покупки в данное время' });
    }

    // Проверка ограниченной доступности
    if (pack.isLimited && pack.remainingStock <= 0) {
      return res.status(400).json({ message: 'Данный пак распродан' });
    }

    // Получение пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    // Проверка достаточности средств
    if (user.coins < pack.price) {
      return res.status(400).json({ message: 'Недостаточно монет для покупки пака' });
    }

    // Начало транзакции
    const t = await sequelize.transaction();

    try {
      // Уменьшение количества доступных паков, если они ограничены
      if (pack.isLimited) {
        pack.remainingStock -= 1;
        await pack.save({ transaction: t });
      }

      // Списание монет с пользователя
      user.coins -= pack.price;
      await user.save({ transaction: t });

      // Создание записи о транзакции
      const transaction = await Transaction.create({
        userId,
        type: 'purchase',
        amount: pack.price,
        description: `Покупка пака "${pack.name}"`
      }, { transaction: t });

      // Добавление предметов из пака в инвентарь пользователя
      const userItemsAdded = [];
      for (const packItem of pack.Items) {
        const itemQuantity = packItem.PackItem.quantity;
        
        // Проверяем, есть ли уже такой предмет у пользователя
        let userItem = await UserItem.findOne({
          where: {
            userId,
            itemId: packItem.id
          },
          transaction: t
        });

        // Если предмет уже есть, увеличиваем количество
        if (userItem) {
          userItem.quantity += itemQuantity;
          await userItem.save({ transaction: t });
        } else {
          // Иначе создаем новую запись
          userItem = await UserItem.create({
            userId,
            itemId: packItem.id,
            quantity: itemQuantity
          }, { transaction: t });
        }

        // Логирование получения предмета
        await ItemHistory.create({
          itemId: packItem.id,
          userId,
          action: 'acquire',
          quantity: itemQuantity,
          details: `Получено из пака "${pack.name}"`,
          transactionId: transaction.id
        }, { transaction: t });

        userItemsAdded.push({
          id: userItem.id,
          itemId: packItem.id,
          name: packItem.name,
          quantity: itemQuantity
        });
      }

      // Подтверждение транзакции
      await t.commit();

      res.status(200).json({
        message: 'Пак успешно куплен',
        userCoins: user.coins,
        items: userItemsAdded,
        transaction
      });
    } catch (error) {
      // Откат транзакции в случае ошибки
      await t.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Ошибка при покупке пака:', error);
    res.status(500).json({ message: 'Ошибка сервера при покупке пака', error: error.message });
  }
}; 