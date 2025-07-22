const { Shop, Item, sequelize } = require('../models');
const { Op } = require('sequelize');

const updateShop = async () => {
  try {
    console.log('Запуск обновления магазина...');

    // Очистка текущего ассортимента магазина
    await Shop.destroy({ where: {} });

    // Получение 4 случайных товаров для продажи за глэмы
    const glamItems = await Item.findAll({
      order: sequelize.random(),
      limit: 4
    });

    for (const item of glamItems) {
      await Shop.create({
        itemId: item.id,
        priceType: 'glam',
        price: Math.floor(Math.random() * 1000) + 100, // Случайная цена
      });
    }

    // Получение 1 случайного эксклюзивного товара для продажи за сапфиры
    const sapphireItem = await Item.findOne({
      where: {
        id: { [Op.notIn]: glamItems.map(i => i.id) }
      },
      order: sequelize.random()
    });

    if (sapphireItem) {
      await Shop.create({
        itemId: sapphireItem.id,
        priceType: 'sapphire',
        price: Math.floor(Math.random() * 50) + 10, // Случайная цена
      });
    }

    console.log('Магазин успешно обновлен.');

  } catch (error) {
    console.error('Ошибка при обновлении магазина:', error);
  }
};

const getShopItems = async (req, res) => {
    try {
        const items = await Shop.findAll({
            include: [{ model: Item, as: 'item' }]
        });
        res.json(items);
    } catch (error) {
        console.error('Ошибка при получении товаров магазина:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};


const getShopStatus = async (req, res) => {
    try {
        // Логика для определения времени следующего обновления
        // Для простоты, предположим, что обновление происходит каждые 3 дня
        // и мы можем вычислить следующее время обновления.
        // Это может потребовать сохранения времени последнего обновления в БД.
        const lastUpdate = new Date(); // Заглушка
        const nextUpdate = new Date(lastUpdate.getTime() + 3 * 24 * 60 * 60 * 1000);

        res.json({
            nextUpdate: nextUpdate.toISOString(),
        });
    } catch (error) {
        console.error('Ошибка при получении статуса магазина:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

const forceUpdateShop = async (req, res) => {
    try {
        await updateShop();
        res.status(200).json({ message: 'Магазин успешно обновлен.' });
    } catch (error) {
        console.error('Ошибка при принудительном обновлении магазина:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

module.exports = {
  updateShop,
  getShopItems,
  getShopStatus,
  forceUpdateShop
};
