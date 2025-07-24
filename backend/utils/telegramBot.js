const { Telegraf } = require('telegraf');
const axios = require('axios');

const token = process.env.TELEGRAM_BOT_TOKEN;
const webAppUrl = process.env.TELEGRAM_WEB_APP_URL;

let bot;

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

  bot.start((ctx) => {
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

    ctx.reply(welcomeMessage, options);
  });

  // Обработчик успешных платежей
  bot.on('successful_payment', async (ctx) => {
    try {
      const payment = ctx.message.successful_payment;
      const userTelegramId = ctx.from.id;
      
      console.log('Получен успешный платеж от пользователя', userTelegramId, ':', payment);
      console.log('Payload платежа:', payment.invoice_payload);
      console.log('ID транзакции:', payment.telegram_payment_charge_id);
      
      // Проверяем формат payload (должен быть sapphire_purchase_USER_ID_TIMESTAMP)
      const payloadParts = payment.invoice_payload.split('_');
      
      if (payloadParts.length >= 4 && payloadParts[0] === 'sapphire' && payloadParts[1] === 'purchase') {
        const userId = parseInt(payloadParts[2]);
        console.log('Извлечен ID пользователя из payload:', userId);
        
        // Здесь можно добавить дополнительную логику для обработки платежа
        // Например, вызов вашего API для начисления сапфиров
        const paymentData = {
          telegramPaymentChargeId: payment.telegram_payment_charge_id,
          payload: payment.invoice_payload,
          userId,
          currency: payment.currency,
          totalAmount: payment.total_amount
        };
        
        console.log('Данные платежа для обработки:', paymentData);
        
        // Здесь можно было бы отправить запрос на ваш API
        // const response = await axios.post(`${process.env.API_URL}/shop/telegram/payment/webhook`, paymentData);
        // console.log('Ответ от API:', response.data);
        
        // Отправляем сообщение об успешной покупке
        ctx.reply(`Спасибо за покупку! Вы успешно приобрели сапфиры.`);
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
  });

  bot.launch();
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

module.exports = { 
  startBot,
  createInvoice,
  createInvoiceLink,
  getBot: () => bot
};