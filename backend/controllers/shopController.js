const { Shop, Item, User, Transaction, sequelize } = require('../models');
const { Op } = require('sequelize');
const { createInvoiceLink } = require('../utils/telegramBot');
const ApiError = require('../utils/ApiError');
const { success } = require('../utils/responseHelper');

const updateShop = async () => {
  try {
    console.log('🏪 ShopController: Начало обновления магазина');
    
    // Очищаем текущий ассортимент
    console.log('🧹 ShopController: Очистка текущего ассортимента магазина');
    await Shop.destroy({ where: {} });
    
    // Получаем предметы для продажи за coins
    console.log('🔍 ShopController: Поиск предметов для продажи за coins');
    const coinsItems = await Item.findAll({
      where: { shopPriceType: 'coins' }
    });
    console.log('💰 ShopController: Найдено предметов за coins:', coinsItems.length);
    
    // Получаем предметы для продажи за donate_coins
    console.log('🔍 ShopController: Поиск предметов для продажи за donate_coins');
    const donateCoinsItems = await Item.findAll({
      where: { shopPriceType: 'donate_coins' }
    });
    console.log('💎 ShopController: Найдено предметов за donate_coins:', donateCoinsItems.length);
    
    const shopItems = [];
    
    // Выбираем до 4 случайных предметов для продажи за coins
    if (coinsItems.length > 0) {
      console.log('🎲 ShopController: Выбор случайных предметов за coins (до 4 штук)');
      const shuffledCoinsItems = coinsItems.sort(() => 0.5 - Math.random());
      const selectedCoinsItems = shuffledCoinsItems.slice(0, Math.min(4, coinsItems.length));
      console.log('✅ ShopController: Выбрано предметов за coins:', selectedCoinsItems.length);
      
      for (const item of selectedCoinsItems) {
        console.log('📦 ShopController: Добавление предмета в магазин:', item.name, 'цена:', item.price || 100, 'coins');
        shopItems.push({
          itemId: item.id,
          priceType: 'coins',
          price: item.price || 100 // Используем цену из таблицы items
        });
      }
    }
    
    // Выбираем до 1 случайного предмета для продажи за donate_coins
    if (donateCoinsItems.length > 0) {
      console.log('🎲 ShopController: Выбор случайного предмета за donate_coins (до 1 штуки)');
      const shuffledDonateItems = donateCoinsItems.sort(() => 0.5 - Math.random());
      const selectedDonateItems = shuffledDonateItems.slice(0, 1);
      console.log('✅ ShopController: Выбрано предметов за donate_coins:', selectedDonateItems.length);
      
      for (const item of selectedDonateItems) {
        console.log('💎 ShopController: Добавление премиум предмета в магазин:', item.name, 'цена:', item.price || 10, 'donate_coins');
        shopItems.push({
          itemId: item.id,
          priceType: 'donate_coins',
          price: item.price || 10 // Используем цену из таблицы items
        });
      }
    }
    
    // Создаем записи в магазине
    if (shopItems.length > 0) {
      console.log('💾 ShopController: Создание записей в магазине, всего предметов:', shopItems.length);
      await Shop.bulkCreate(shopItems);
      console.log('✅ ShopController: Магазин успешно обновлен');
    } else {
      console.log('⚠️ ShopController: Нет предметов для добавления в магазин');
    }
    
  } catch (error) {
    console.error('❌ ShopController: Ошибка при обновлении магазина:', error);
  }
};

const getShopItems = async (req, res, next) => {
    try {
        console.log('🏪 ShopController: Запрос товаров магазина');
        
        const items = await Shop.findAll({
            include: [{ model: Item, as: 'item' }]
        });
        
        console.log('📦 ShopController: Найдено товаров в магазине:', items.length);
        
        // Преобразуем данные для удобства использования во frontend
        const formattedItems = items.map(shopItem => {
            console.log('🔄 ShopController: Форматирование товара:', shopItem.item?.name, 'цена:', shopItem.price, shopItem.priceType);
            return {
                id: shopItem.id,
                itemId: shopItem.itemId,
                priceType: shopItem.priceType,
                price: shopItem.price,
                isActive: shopItem.isActive,
                addedAt: shopItem.addedAt,
                lastUpdated: shopItem.lastUpdated,
                sortOrder: shopItem.sortOrder,
                // Вложенный объект item
                item: shopItem.item ? {
                    id: shopItem.item.id,
                    name: shopItem.item.name,
                    description: shopItem.item.description,
                    image: shopItem.item.image,
                    rarity: shopItem.item.rarity,
                    type: shopItem.item.type,
                    slot: shopItem.item.slot,
                    stats: shopItem.item.stats
                } : null
            };
        });
        
        console.log('✅ ShopController: Товары магазина успешно отформатированы и отправлены');
        return success(res, formattedItems, 'Товары магазина получены успешно');
     } catch (error) {
         console.error('❌ ShopController: Ошибка при получении товаров магазина:', error);
         return next(ApiError.internal('Внутренняя ошибка сервера'));
     }
 };


const getShopStatus = async (req, res, next) => {
    try {
        console.log('📊 ShopController: Запрос статуса магазина');
        
        // Логика для определения времени следующего обновления
        // Для простоты, предположим, что обновление происходит каждые 3 дня
        // и мы можем вычислить следующее время обновления.
        // Это может потребовать сохранения времени последнего обновления в БД.
        const lastUpdate = new Date(); // Заглушка
        const nextUpdate = new Date(lastUpdate.getTime() + 3 * 24 * 60 * 60 * 1000);
        
        console.log('⏰ ShopController: Последнее обновление:', lastUpdate.toISOString());
        console.log('⏰ ShopController: Следующее обновление:', nextUpdate.toISOString());

        console.log('✅ ShopController: Статус магазина успешно получен');
        return success(res, {
            nextUpdate: nextUpdate.toISOString(),
        }, 'Статус магазина получен успешно');
    } catch (error) {
        console.error('❌ ShopController: Ошибка при получении статуса магазина:', error);
        return next(ApiError.internal('Внутренняя ошибка сервера'));
    }
};

const forceUpdateShop = async (req, res, next) => {
    try {
        console.log('🔄 ShopController: Запрос принудительного обновления магазина');
        
        await updateShop();
        
        console.log('✅ ShopController: Принудительное обновление магазина завершено');
        return success(res, null, 'Магазин успешно обновлен');
    } catch (error) {
        console.error('❌ ShopController: Ошибка при принудительном обновлении магазина:', error);
        return next(ApiError.internal('Внутренняя ошибка сервера'));
    }
};

// Создание инвойса для покупки сапфиров через Telegram Stars
const createStarsInvoice = async (req, res, next) => {
    try {
        const { packageType } = req.body;
        const userId = req.user.id;
        
        console.log('⭐ ShopController: Запрос создания Stars инвойса, пользователь:', userId, 'пакет:', packageType);
        
        if (!packageType) {
            console.log('❌ ShopController: Не указан тип пакета');
            return next(ApiError.badRequest('Не указан тип пакета'));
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
            console.log('❌ ShopController: Неизвестный тип пакета:', packageType);
            return next(ApiError.badRequest('Неизвестный тип пакета'));
        }
        
        console.log('📦 ShopController: Выбранный пакет:', selectedPackage.title, 'звезд:', selectedPackage.stars, 'сапфиров:', selectedPackage.sapphires);
        
        // Создаем уникальный payload
        const timestamp = Date.now();
        const payload = `stars_purchase_${userId}_${packageType}_${timestamp}`;
        console.log('🔑 ShopController: Создан payload:', payload);
        
        // Создаем инвойс-ссылку
        console.log('🔗 ShopController: Создание инвойс-ссылки через Telegram Bot API');
        const invoiceUrl = await createInvoiceLink(
            selectedPackage.title,
            selectedPackage.description,
            payload,
            [{ label: selectedPackage.title, amount: selectedPackage.stars }]
        );
        
        console.log('✅ ShopController: Инвойс-ссылка успешно создана');
        
        success(res, {
            invoice: {
                url: invoiceUrl,
                payload: payload,
                package: selectedPackage
            }
        });
        
    } catch (error) {
        console.error('❌ ShopController: Ошибка при создании Stars инвойса:', error);
        next(ApiError.internal('Ошибка при создании платежа'));
    }
};

// Обработка webhook от Telegram для Stars платежей
const handleStarsWebhook = async (req, res, next) => {
    try {
        const update = req.body;
        
        console.log('🔔 ShopController: Получен Stars webhook');
        
        // Проверяем на успешный платеж
        if (update.message && update.message.successful_payment) {
            const payment = update.message.successful_payment;
            const userTelegramId = update.message.from.id;
            
            console.log('💳 ShopController: Обнаружен успешный платеж, Telegram ID:', userTelegramId);
            console.log('📋 ShopController: Payload платежа:', payment.invoice_payload);
            console.log('🆔 ShopController: Charge ID:', payment.telegram_payment_charge_id);
            
            const payloadParts = payment.invoice_payload.split('_');
            
            if (payloadParts.length >= 4 && payloadParts[0] === 'stars' && payloadParts[1] === 'purchase') {
                const userId = parseInt(payloadParts[2]);
                const packageType = payloadParts[3];
                
                console.log('🔍 ShopController: Парсинг payload - пользователь ID:', userId, 'тип пакета:', packageType);
                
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
                    console.error('❌ ShopController: Неизвестный тип пакета:', packageType);
                    return next(ApiError.badRequest('Неизвестный тип пакета'));
                }
                
                console.log('💎 ShopController: К начислению сапфиров:', sapphiresToAdd);
                
                // Начинаем транзакцию
                console.log('🔄 ShopController: Начало транзакции для обработки платежа');
                const t = await sequelize.transaction();
                
                try {
                    // Находим пользователя
                    console.log('👤 ShopController: Поиск пользователя с ID:', userId);
                    const user = await User.findByPk(userId, { transaction: t });
                    if (!user) {
                        console.log('❌ ShopController: Пользователь не найден');
                        await t.rollback();
                        return next(ApiError.notFound('Пользователь не найден'));
                    }
                    
                    console.log('✅ ShopController: Пользователь найден:', user.username, 'текущие сапфиры:', user.donate_coins);
                    
                    // Проверяем, не был ли этот платеж уже обработан
                    console.log('🔍 ShopController: Проверка на дублирование платежа');
                    const existingTransaction = await Transaction.findOne({
                        where: { telegramPaymentChargeId: payment.telegram_payment_charge_id },
                        transaction: t
                    });
                    
                    if (existingTransaction) {
                        console.log('⚠️ ShopController: Платеж уже был обработан:', payment.telegram_payment_charge_id);
                        await t.rollback();
                        return success(res, { message: 'Платеж уже обработан' });
                    }
                    
                    console.log('💰 ShopController: Начисление сапфиров пользователю');
                    
                    // Начисляем сапфиры
                    await user.increment('donate_coins', { by: sapphiresToAdd, transaction: t });
                    
                    // Перезагружаем пользователя для проверки
                    await user.reload({ transaction: t });
                    console.log('✅ ShopController: Сапфиры начислены, новый баланс:', user.donate_coins);
                    
                    // Создаем запись о транзакции
                    console.log('📊 ShopController: Создание записи транзакции');
                    await Transaction.create({
                        userId: userId,
                        type: 'donate_coins_purchase',
                        amount: sapphiresToAdd,
                        description: `Покупка ${sapphiresToAdd} сапфиров через Telegram Stars (${packageType})`,
                        telegramPaymentChargeId: payment.telegram_payment_charge_id,
                        invoicePayload: payment.invoice_payload
                    }, { transaction: t });
                    
                    await t.commit();
                    console.log('✅ ShopController: Транзакция успешно завершена');
                    
                } catch (error) {
                    console.error('❌ ShopController: Ошибка в транзакции:', error);
                    await t.rollback();
                    throw error;
                }
            } else {
                console.log('⚠️ ShopController: Неверный формат payload:', payment.invoice_payload);
            }
        } else {
            console.log('ℹ️ ShopController: Webhook не содержит успешного платежа');
        }
        
        success(res, {});
        
    } catch (error) {
        console.error('❌ ShopController: Ошибка при обработке Stars webhook:', error);
        next(ApiError.internal('Ошибка обработки платежа'));
    }
};

// Получение доступных пакетов Stars
const getStarsPackages = async (req, res, next) => {
    try {
        console.log('📦 ShopController: Запрос списка доступных Stars пакетов');
        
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
        
        console.log('✅ ShopController: Возвращено пакетов:', packages.length);
        
        success(res, { packages });
        
    } catch (error) {
        console.error('❌ ShopController: Ошибка при получении пакетов Stars:', error);
        next(ApiError.internal('Внутренняя ошибка сервера'));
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
