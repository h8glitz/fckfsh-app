const axios = require('axios');

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHANNEL_USERNAME = process.env.TELEGRAM_CHANNEL_USERNAME; // Имя канала без @

const isUserSubscribedToChannel = async (telegramId) => {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHANNEL_USERNAME) {
    console.warn('TELEGRAM_BOT_TOKEN или TELEGRAM_CHANNEL_USERNAME не установлены. Проверка подписки будет пропущена.');
    return true; // В режиме разработки или при отсутствии настроек возвращаем true
  }

  try {
    const response = await axios.get(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getChatMember`,
      {
        params: {
          chat_id: `@${TELEGRAM_CHANNEL_USERNAME}`,
          user_id: telegramId,
        },
      }
    );

    const status = response.data.result.status;
    // Пользователь считается подписанным, если его статус "member", "administrator" или "creator"
    return ['member', 'administrator', 'creator'].includes(status);
  } catch (error) {
    // В случае ошибки API Telegram, предположим, что пользователь не подписан,
    // чтобы предотвратить злоупотребления.
    return false;
  }
};

module.exports = {
  isUserSubscribedToChannel,
};