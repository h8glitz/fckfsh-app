const { Shop, Item, User, Transaction, File, sequelize } = require('../../database');
const { Op } = require('sequelize');
const { telegramBot } = require('../../shared');
const { createInvoiceLink } = telegramBot;
const logger = require('../../../config/winston').createModuleLogger({ module: 'shop' });

/**
 * Helper: Format Item with pre-signed URLs
 */
async function formatItemWithUrls(item) {
  const itemData = item.toJSON ? item.toJSON() : item;
  
  // Generate pre-signed URLs for model and image
  try {
    if (item.getModelPresignedUrl) {
      itemData.modelUrl = await item.getModelPresignedUrl();
    }
    if (item.getImagePresignedUrl) {
      const imageUrl = await item.getImagePresignedUrl();
      itemData.images = imageUrl ? [imageUrl] : [];
      itemData.image = imageUrl; // For backward compatibility
    }
  } catch (error) {
    logger.error('Error generating pre-signed URLs for item:', item.id, error.message);
  }
  
  return itemData;
}

const updateShop = async () => {
  try {
    // Очищаем текущий ассортимент
    await Shop.destroy({ where: {} });
    
    // Получаем предметы для продажи за coins
    const coinsItems = await Item.findAll({
      where: { shopPriceType: 'coins' }
    });
    
    // Получаем предметы для продажи за donate_coins
    const donateCoinsItems = await Item.findAll({
      where: { shopPriceType: 'donate_coins' }
    });
    
    const shopItems = [];
    
    // Выбираем до 4 случайных предметов для продажи за coins
    if (coinsItems.length > 0) {
      const shuffledCoinsItems = coinsItems.sort(() => 0.5 - Math.random());
      const selectedCoinsItems = shuffledCoinsItems.slice(0, Math.min(4, coinsItems.length));
      
      for (const item of selectedCoinsItems) {
        shopItems.push({
          itemId: item.id,
          priceType: 'coins',
          price: item.price || 100 // Используем цену из таблицы items
        });
      }
    }
    
    // Выбираем до 1 случайного предмета для продажи за donate_coins
    if (donateCoinsItems.length > 0) {
      const shuffledDonateItems = donateCoinsItems.sort(() => 0.5 - Math.random());
      const selectedDonateItems = shuffledDonateItems.slice(0, 1);
      
      for (const item of selectedDonateItems) {
        shopItems.push({
          itemId: item.id,
          priceType: 'donate_coins',
          price: item.price || 10 // Используем цену из таблицы items
        });
      }
    }
    
    // Создаем записи в магазине
    if (shopItems.length > 0) {
      await Shop.bulkCreate(shopItems);
    }
    
    logger.info(`Магазин обновлен! Добавлено ${shopItems.length} предметов`);
  } catch (error) {
    logger.error('Ошибка при обновлении магазина:', error);
  }
};

const getShopItems = async (req, res) => {
    try {
        const items = await Shop.findAll({
            include: [{ 
                model: Item, 
                as: 'item',
                include: [
                    { model: File, as: 'modelFile', required: false },
                    { model: File, as: 'imageFile', required: false }
                ]
            }]
        });
        
        // Преобразуем данные для удобства использования во frontend
        const formattedItems = await Promise.all(items.map(async (shopItem) => {
            let itemData = null;
            
            if (shopItem.item) {
                // Get pre-signed URLs for item
                itemData = await formatItemWithUrls(shopItem.item);
            }
            
            return {
                id: shopItem.id,
                itemId: shopItem.itemId,
                priceType: shopItem.priceType,
                price: shopItem.price,
                isActive: shopItem.isActive,
                addedAt: shopItem.addedAt,
                lastUpdated: shopItem.lastUpdated,
                sortOrder: shopItem.sortOrder,
                // Вложенный объект item с pre-signed URLs
                item: itemData
            };
        }));
        
        res.json(formattedItems);
     } catch (error) {
         logger.error('Ошибка при получении товаров магазина:', error);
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
        logger.error('Ошибка при получении статуса магазина:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

const forceUpdateShop = async (req, res) => {
    try {
        await updateShop();
        res.status(200).json({ message: 'Магазин успешно обновлен.' });
    } catch (error) {
        logger.error('Ошибка при принудительном обновлении магазина:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

// Создание инвойса для покупки сапфиров через Telegram Stars
const createStarsInvoice = async (req, res) => {
    try {
        const { packageType } = req.body;
        const userId = req.user.id;
        
        if (!packageType) {
            return res.status(400).json({ message: 'Не указан тип пакета' });
        }
        
        // Определяем пакеты сапфиров
        const packages = {
            s1: { stars: 49, sapphires: 20, title: 'Стартовый пакет', description: '20 сапфиров за 49 звезд' },
            s2: { stars: 99, sapphires: 50, title: 'Малый пакет', description: '50 сапфиров за 99 звезд' },
            s3: { stars: 159, sapphires: 100, title: 'Базовый пакет', description: '100 сапфиров за 159 звезд' },
            s4: { stars: 229, sapphires: 150, title: 'Средний пакет', description: '150 сапфиров за 229 звезд' },
            s5: { stars: 299, sapphires: 200, title: 'Продвинутый пакет', description: '200 сапфиров за 299 звезд' },
            s6: { stars: 499, sapphires: 500, title: 'Большой пакет', description: '500 сапфиров за 499 звезд' },
            s7: { stars: 699, sapphires: 700, title: 'Премиум пакет', description: '700 сапфиров за 699 звезд' },
            s8: { stars: 899, sapphires: 1000, title: 'Мега пакет', description: '1000 сапфиров за 899 звезд' },
            s9: { stars: 1999, sapphires: 3000, title: 'Ультра пакет', description: '3000 сапфиров за 1999 звезд' }
        };
        
        const selectedPackage = packages[packageType];
        if (!selectedPackage) {
            return res.status(400).json({ message: 'Неизвестный тип пакета' });
        }
        
        // Создаем уникальный payload
        const timestamp = Date.now();
        const payload = `stars_purchase_${userId}_${packageType}_${timestamp}`;
        
        // Создаем инвойс-ссылку
        const invoiceUrl = await createInvoiceLink(
            selectedPackage.title,
            selectedPackage.description,
            payload,
            [{ label: selectedPackage.title, amount: selectedPackage.stars }]
        );
        
        res.json({
            success: true,
            invoice: {
                url: invoiceUrl,
                payload: payload,
                package: selectedPackage
            }
        });
        
    } catch (error) {
        logger.error('Ошибка при создании Stars инвойса:', error);
        res.status(500).json({ message: 'Ошибка при создании платежа' });
    }
};

// Обработка webhook от Telegram для Stars платежей
const handleStarsWebhook = async (req, res) => {
    try {
        const update = req.body;
        
        // Проверяем на успешный платеж
        if (update.message && update.message.successful_payment) {
            const payment = update.message.successful_payment;
            const userTelegramId = update.message.from.id;
            
            logger.info('Получен Stars платеж:', payment);
            
            // Парсим payload
            const payloadParts = payment.invoice_payload.split('_');
            
            if (payloadParts.length >= 4 && payloadParts[0] === 'stars' && payloadParts[1] === 'purchase') {
                const userId = parseInt(payloadParts[2]);
                const packageType = payloadParts[3];
                
                // Определяем количество сапфиров для начисления
                const packages = {
                    s1: 20,
                    s2: 50,
                    s3: 100,
                    s4: 150,
                    s5: 200,
                    s6: 500,
                    s7: 700,
                    s8: 1000,
                    s9: 3000
                };
                
                const sapphiresToAdd = packages[packageType];
                if (!sapphiresToAdd) {
                    logger.error('Неизвестный тип пакета:', packageType);
                    return res.status(400).json({ message: 'Неизвестный тип пакета' });
                }
                
                // Начинаем транзакцию
                const t = await sequelize.transaction();
                
                try {
                    // Находим пользователя
                    const user = await User.findByPk(userId, { transaction: t });
                    if (!user) {
                        await t.rollback();
                        return res.status(404).json({ message: 'Пользователь не найден' });
                    }
                    
                    // Проверяем, не был ли этот платеж уже обработан
                    const existingTransaction = await Transaction.findOne({
                        where: { telegramPaymentChargeId: payment.telegram_payment_charge_id },
                        transaction: t
                    });
                    
                    if (existingTransaction) {
                        await t.rollback();
                        logger.info('Платеж уже был обработан:', payment.telegram_payment_charge_id);
                        return res.json({ success: true, message: 'Платеж уже обработан' });
                    }
                    
                    // Логируем состояние пользователя до начисления
                    logger.info(`Пользователь ${userId} до начисления: donate_coins = ${user.donate_coins}`);
                    
                    // Начисляем сапфиры
                    await user.increment('donate_coins', { by: sapphiresToAdd, transaction: t });
                    
                    // Перезагружаем пользователя для проверки
                    await user.reload({ transaction: t });
                    logger.info(`Пользователь ${userId} после начисления: donate_coins = ${user.donate_coins}`);
                    
                    // Создаем запись о транзакции
                    await Transaction.create({
                        userId: userId,
                        type: 'donate_coins_purchase',
                        amount: sapphiresToAdd,
                        description: `Покупка ${sapphiresToAdd} сапфиров через Telegram Stars (${packageType})`,
                        telegramPaymentChargeId: payment.telegram_payment_charge_id,
                        invoicePayload: payment.invoice_payload
                    }, { transaction: t });
                    
                    await t.commit();
                    
                    logger.info(`Успешно начислено ${sapphiresToAdd} сапфиров пользователю ${userId}. Итого: ${user.donate_coins}`);
                    
                } catch (error) {
                    await t.rollback();
                    throw error;
                }
            }
        }
        
        res.json({ success: true });
        
    } catch (error) {
        logger.error('Ошибка при обработке Stars webhook:', error);
        res.status(500).json({ message: 'Ошибка обработки платежа' });
    }
};

// Получение доступных пакетов Stars
const getStarsPackages = async (req, res) => {
    try {
        const packages = [
            {
                id: 's1',
                title: 'Стартовый пакет',
                description: '20 сапфиров',
                stars: 49,
                sapphires: 20,
                popular: false
            },
            {
                id: 's2',
                title: 'Малый пакет',
                description: '50 сапфиров',
                stars: 99,
                sapphires: 50,
                popular: false
            },
            {
                id: 's3',
                title: 'Базовый пакет',
                description: '100 сапфиров',
                stars: 159,
                sapphires: 100,
                popular: false
            },
            {
                id: 's4',
                title: 'Средний пакет',
                description: '150 сапфиров',
                stars: 229,
                sapphires: 150,
                popular: true
            },
            {
                id: 's5',
                title: 'Продвинутый пакет',
                description: '200 сапфиров',
                stars: 299,
                sapphires: 200,
                popular: false
            },
            {
                id: 's6',
                title: 'Большой пакет',
                description: '500 сапфиров',
                stars: 499,
                sapphires: 500,
                popular: false
            },
            {
                id: 's7',
                title: 'Премиум пакет',
                description: '700 сапфиров',
                stars: 699,
                sapphires: 700,
                popular: false
            },
            {
                id: 's8',
                title: 'Мега пакет',
                description: '1000 сапфиров',
                stars: 899,
                sapphires: 1000,
                popular: false
            },
            {
                id: 's9',
                title: 'Ультра пакет',
                description: '3000 сапфиров',
                stars: 1999,
                sapphires: 3000,
                popular: false
            }
        ];
        
        res.json({ packages });
        
    } catch (error) {
        logger.error('Ошибка при получении пакетов Stars:', error);
        res.status(500).json({ message: 'Внутренняя ошибка сервера' });
    }
};

module.exports = {
  updateShop,
  getShopItems,
  getShopStatus,
  forceUpdateShop,
  createStarsInvoice,
  handleStarsWebhook,
  getStarsPackages
};
