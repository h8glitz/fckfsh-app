const { Item, User, UserItem, Transaction, ItemHistory } = require('../models');
const { Op } = require('sequelize');

// Получение всех товаров в магазине
exports.getShopItems = async (req, res) => {
  try {
    const { type, rarity, brandId } = req.query;
    
    // Формирование условий поиска
    const baseWhere = {
      isAvailableInShop: true
    };
    
    if (type) baseWhere.type = type;
    if (rarity) baseWhere.rarity = rarity;
    if (brandId) baseWhere.brandId = brandId;
 
    // Получение товаров
    const items = await Item.findAll({
      where: {
        ...baseWhere,
        [Op.or]: [
          { shopPriceType: 'coins', isLimited: false }, // Ротируемые товары за глэмы
          { shopPriceType: 'donate_coins' },           // Статичные товары за сапфиры
          { isLimited: true, remainingStock: { [Op.gt]: 0 } } // Ограниченные товары
        ]
      },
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

// Получение статуса магазина
exports.getShopStatus = async (req, res) => {
  try {
    // Здесь можно добавить логику для получения статуса магазина
    // Например, время следующего обновления товаров
    const status = {
      lastUpdate: new Date(),
      nextUpdate: new Date(Date.now() + 24 * 60 * 60 * 1000), // через 24 часа
      isActive: true
    };

    res.status(200).json(status);
  } catch (error) {
    console.error('Ошибка при получении статуса магазина:', error);
    res.status(500).json({ message: 'Ошибка сервера при получении статуса магазина' });
  }
};

// Административное обновление товаров магазина
exports.adminRefreshShopItems = async (req, res) => {
  try {
    // Логика обновления товаров магазина
    res.status(200).json({ message: 'Товары магазина обновлены' });
  } catch (error) {
    console.error('Ошибка при обновлении товаров магазина:', error);
    res.status(500).json({ message: 'Ошибка сервера при обновлении товаров магазина' });
  }
};

// Покупка товара
exports.purchaseItem = async (req, res) => {
  try {
    // Логика покупки товара
    res.status(200).json({ message: 'Товар успешно куплен' });
  } catch (error) {
    console.error('Ошибка при покупке товара:', error);
    res.status(500).json({ message: 'Ошибка сервера при покупке товара' });
  }
};

// Покупка сапфиров за звезды Телеграм
exports.purchaseSapphires = async (req, res) => {
  try {
    // Логика покупки сапфиров
    res.status(200).json({ message: 'Сапфиры успешно куплены' });
  } catch (error) {
    console.error('Ошибка при покупке сапфиров:', error);
    res.status(500).json({ message: 'Ошибка сервера при покупке сапфиров' });
  }
};

// Обработка вебхука платежей Telegram
exports.processTelegramPayment = async (req, res) => {
  try {
    // Логика обработки платежа
    res.status(200).json({ message: 'Платеж обработан' });
  } catch (error) {
    console.error('Ошибка при обработке платежа:', error);
    res.status(500).json({ message: 'Ошибка сервера при обработке платежа' });
  }
};


