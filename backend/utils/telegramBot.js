const { Telegraf } = require('telegraf');
const axios = require('axios');

const token = process.env.TELEGRAM_BOT_TOKEN;
const webAppUrl = process.env.TELEGRAM_WEB_APP_URL;

let bot;
let isRestarting = false;

function startBot() {
  if (!token) {
    console.error('TELEGRAM_BOT_TOKEN не найден в .env. Бот не будет запущен.');
    return;
  }
  if (!webAppUrl) {
    console.error('TELEGRAM_WEB_APP_URL не найден в .env. Бот не будет запущен.');
    return;
  }

  bot = new Telegraf(token);

  bot.start(async (ctx) => {
    try {
      const chatId = ctx.chat.id;
      const refCode = ctx.payload; // Получаем реферальный код из payload

      const welcomeMessage = "Добро пожаловать в FCKFSH! Откройте Mini App, чтобы начать.";

      const options = {
        reply_markup: {
          inline_keyboard: [
            [{ text: 'Запустить Mini App', web_app: { url: refCode ? `${webAppUrl}?startapp=ref_${refCode}` : webAppUrl } }]
          ]
        }
      };

      await ctx.reply(welcomeMessage, options);
    } catch (error) {
      if (error.code === 403) {
        console.log(`Пользователь ${ctx?.from?.id || 'неизвестный'} заблокировал бота при команде /start`);
        return;
      }
      console.error('Ошибка при обработке команды /start:', error);
    }
  });

  // Обработчик успешных платежей
  bot.on('successful_payment', async (ctx) => {
    try {
      const payment = ctx.message.successful_payment;
      const userTelegramId = ctx.from.id;
      
      console.log('Получен успешный платеж от пользователя', userTelegramId, ':', payment);
      console.log('Payload платежа:', payment.invoice_payload);
      console.log('ID транзакции:', payment.telegram_payment_charge_id);
      console.log('Валюта:', payment.currency);
      console.log('Сумма:', payment.total_amount);
      
      // Проверяем формат payload для Stars платежей
      const payloadParts = payment.invoice_payload.split('_');
      
      if (payloadParts.length >= 4 && payloadParts[0] === 'stars' && payloadParts[1] === 'purchase') {
        const userId = parseInt(payloadParts[2]);
        const packageType = payloadParts[3];
        console.log('Обработка Stars платежа для пользователя:', userId, 'пакет:', packageType);
        
        try {
          // Отправляем webhook на наш сервер для обработки
          const webhookData = {
            message: {
              successful_payment: payment,
              from: { id: userTelegramId }
            }
          };
          
          const apiUrl = process.env.API_URL || 'http://localhost:5000';
          const response = await axios.post(`${apiUrl}/api/shop/stars/webhook`, webhookData);
          
          if (response.data.success) {
            // Определяем количество сапфиров по типу пакета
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
            
            const sapphires = packages[packageType] || 0;
            try {
              await ctx.reply(`🎉 Спасибо за покупку! Вам начислено ${sapphires} сапфиров через Telegram Stars!`);
            } catch (replyError) {
              if (replyError.code === 403) {
                console.log(`Не удалось отправить сообщение о покупке пользователю ${userTelegramId} - бот заблокирован`);
              } else {
                console.error('Ошибка при отправке сообщения о покупке:', replyError);
              }
            }
          } else {
            try {
              await ctx.reply('❌ Произошла ошибка при обработке платежа. Обратитесь в поддержку.');
            } catch (replyError) {
              if (replyError.code === 403) {
                console.log(`Не удалось отправить сообщение об ошибке пользователю ${userTelegramId} - бот заблокирован`);
              } else {
                console.error('Ошибка при отправке сообщения об ошибке:', replyError);
              }
            }
          }
        } catch (apiError) {
          console.error('Ошибка при вызове API webhook:', apiError.message);
          try {
            await ctx.reply('❌ Произошла ошибка при обработке платежа. Обратитесь в поддержку.');
          } catch (replyError) {
            if (replyError.code === 403) {
              console.log(`Не удалось отправить сообщение об ошибке API пользователю ${userTelegramId} - бот заблокирован`);
            } else {
              console.error('Ошибка при отправке сообщения об ошибке API:', replyError);
            }
          }
        }
      } else if (payloadParts.length >= 4 && payloadParts[0] === 'donate_coins' && payloadParts[1] === 'purchase') {
        // Обработка старых платежей (для совместимости)
        const userId = parseInt(payloadParts[2]);
        console.log('Извлечен ID пользователя из payload (старый формат):', userId);
        try {
          await ctx.reply(`Спасибо за покупку! Вы успешно приобрели донат-монеты.`);
        } catch (replyError) {
          if (replyError.code === 403) {
            console.log(`Не удалось отправить сообщение о старом платеже пользователю ${userTelegramId} - бот заблокирован`);
          } else {
            console.error('Ошибка при отправке сообщения о старом платеже:', replyError);
          }
        }
      } else {
        console.error('Некорректный формат payload:', payment.invoice_payload);
      }
    } catch (error) {
      console.error('Ошибка при обработке успешного платежа:', error);
    }
  });

  // Обработка предварительной проверки платежа
  bot.on('pre_checkout_query', (ctx) => {
    console.log('Получен pre_checkout_query:', ctx.preCheckoutQuery);
    ctx.answerPreCheckoutQuery(true);
  });

  bot.catch((err, ctx) => {
    console.error(`Ошибка для ${ctx.updateType}:`, err);
    
    // Обработка специфических ошибок
    if (err.code === 403) {
      console.log(`Пользователь ${ctx?.from?.id || 'неизвестный'} заблокировал бота. Продолжаем работу.`);
      return; // Не крашим бота при блокировке пользователем
    }
    
    // Обработка других критических ошибок
    if (err.code === 401) {
      console.error('Неверный токен бота! Проверьте TELEGRAM_BOT_TOKEN в .env файле.');
      return;
    }
    
    // Логируем другие ошибки, но не крашим бота
    console.error('Необработанная ошибка бота:', {
      code: err.code,
      message: err.message,
      description: err.description
    });
  });

  bot.launch().catch(error => {
    console.error('Критическая ошибка при запуске бота:', error);
    if (!isRestarting) {
      console.log('Попытка перезапуска бота через 5 секунд...');
      isRestarting = true;
      setTimeout(() => {
        isRestarting = false;
        startBot();
      }, 5000);
    }
  });
  console.log('Telegram бот успешно запущен.');

  // Graceful stop
  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
  
  // Для отладки: проверка, что бот настроен на прием платежей
  // Запрос к BotFather для получения информации о платежах
  (async () => {
    try {
      const response = await axios.get(`https://api.telegram.org/bot${token}/getMe`);
      console.log('Информация о боте:', response.data.result);
      console.log('Бот проверен и готов к работе. Убедитесь, что настройки платежей включены в BotFather.');
    } catch (error) {
      console.error('Не удалось получить информацию о боте:', error.message);
    }
  })();
}

/**
 * Создает инвойс-ссылку для мини-приложения
 * @param {string} title - Название покупки
 * @param {string} description - Описание покупки
 * @param {string} payload - Уникальный идентификатор платежа
 * @param {Array<{label: string, amount: number}>} prices - Массив цен
 * @returns {Promise<string>} - URL инвойса
 */
async function createInvoiceLink(title, description, payload, prices) {
  if (!token) {
    throw new Error('TELEGRAM_BOT_TOKEN не настроен');
  }
  
  try {
    console.log('Создаем инвойс-ссылку с параметрами:', {
      title, description, payload, prices
    });
    
    // Используем прямой запрос к Bot API для создания инвойс-ссылки
    const response = await axios.post(`https://api.telegram.org/bot${token}/createInvoiceLink`, {
      title,
      description,
      payload,
      provider_token: "", // Для Stars используем пустую строку
      currency: "XTR",    // XTR - валюта для Telegram Stars
      prices: prices
    });
    
    if (response.data && response.data.ok && response.data.result) {
      console.log('Создана инвойс-ссылка:', response.data.result);
      return response.data.result; // Возвращаем инвойс-URL
    } else {
      console.error('Ошибка в ответе API:', response.data);
      throw new Error(`Ошибка создания инвойс-ссылки: ${JSON.stringify(response.data)}`);
    }
  } catch (error) {
    console.error('Ошибка при вызове createInvoiceLink:', 
      error.response?.data || error.message,
      'Статус:', error.response?.status);
    throw error;
  }
}

/**
 * Создает ссылку на инвойс для покупки сапфиров с указанием chatId (устаревший метод)
 * @param {number} chatId - ID чата пользователя в Telegram
 * @param {string} title - Название покупки
 * @param {string} description - Описание покупки
 * @param {string} payload - Уникальный идентификатор платежа
 * @param {Array<{label: string, amount: number}>} prices - Массив цен
 * @returns {Promise<{invoiceUrl: string, messageId: number}>} - Результат создания инвойса
 * @deprecated Используйте createInvoiceLink для Mini Apps
 */
async function createInvoice(chatId, title, description, payload, prices) {
  if (!bot) {
    throw new Error('Telegram бот не инициализирован');
  }
  
  try {
    const response = await bot.telegram.sendInvoice(chatId, title, description, payload, '', 'XTR', prices, {
      is_flexible: false,
      need_name: false,
      need_phone_number: false,
      need_email: false,
      need_shipping_address: false,
      send_phone_number_to_provider: false,
      send_email_to_provider: false,
      disable_notification: true,
    });
    
    // Извлекаем URL инвойса из ответа
    const invoiceUrl = response.payment_url;
    
    return {
      invoiceUrl,
      messageId: response.message_id
    };
  } catch (error) {
    console.error('Ошибка создания инвойса:', error);
    throw error;
  }
}

// Функция для проверки состояния бота
function getBotStatus() {
  return {
    isRunning: bot && bot.telegram,
    isRestarting: isRestarting
  };
}

// Функция для принудительного перезапуска бота
function restartBot() {
  if (isRestarting) {
    console.log('Бот уже перезапускается...');
    return;
  }
  
  console.log('Принудительный перезапуск бота...');
  if (bot) {
    try {
      bot.stop();
    } catch (error) {
      console.error('Ошибка при остановке бота:', error);
    }
  }
  
  isRestarting = true;
  setTimeout(() => {
    isRestarting = false;
    startBot();
  }, 2000);
}

module.exports = { 
  startBot,
  createInvoice,
  createInvoiceLink,
  getBot: () => bot,
  getBotStatus,
  restartBot
};