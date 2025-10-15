const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');
const { NewMessage } = require('telegram/events');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { NewsNoApprove } = require('../modules/database');
const input = require('input');

// Загрузка конфигурации из .env
const API_ID = parseInt(process.env.TELEGRAM_API_ID) || 23121770;
const API_HASH = process.env.TELEGRAM_API_HASH || '29bb4dc90c17d091a6af21b58f2d66a9';
const SESSION_STRING = process.env.TELEGRAM_SESSION_STRING || '';

// Настройки каналов для мониторинга
// Важно: используйте правильный формат имени канала без '@' для корректной работы
const monitoredChannels = {
  'testfcknew': { title: 'FCKFSH News Test', brandId: null },
  // Добавьте другие каналы здесь по мере необходимости
};

// Создаем клиент
const stringSession = new StringSession(SESSION_STRING);
const client = new TelegramClient(stringSession, API_ID, API_HASH, {
  connectionRetries: 5,
});

/**
 * Функция для загрузки изображения из сообщения
 * @param {Object} message - Сообщение из телеграма
 * @returns {Promise<string|null>} - Путь к сохраненному файлу или null при ошибке
 */
async function downloadImage(message) {
  try {
    if (!message.media) return null;
    
    // Создаем директорию для сохранения, если не существует
    const uploadDir = path.join(__dirname, '../uploads/news');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    // Скачиваем файл
    const timestamp = Date.now();
    const fileName = `${timestamp}-telegram_image.jpg`;
    const filePath = path.join(uploadDir, fileName);
    
    await client.downloadMedia(message.media, {
      outputFile: filePath,
    });
    
    return `/news/${fileName}`;
  } catch (error) {
    console.error('Ошибка при загрузке изображения:', error);
    return null;
  }
}

/**
 * Обработчик сообщения из канала
 * @param {Object} event - Событие нового сообщения
 */
async function handleNewMessage(event) {
  try {
    const message = event.message;
    
    // Получаем информацию о чате
    const chat = await message.getChat();
    const channelUsername = chat.username;
    
    // Проверяем, находится ли канал в списке мониторинга
    const channelInfo = monitoredChannels[channelUsername];
    if (!channelInfo) {
      console.log(`Пропуск сообщения из неотслеживаемого канала: ${channelUsername}`);
      return;
    }
    
    console.log(`Новое сообщение из канала ${channelUsername}`);
    
    // Получаем контент сообщения
    const content = message.text || message.caption || '';
    if (!content) {
      console.log('Пропуск сообщения без текста');
      return;
    }
    
    // Разбиваем контент на строки
    const contentLines = content.split('\n');
    
    // Обрабатываем заголовок - первая строка, ограничение 100 символов
    const title = contentLines[0].substring(0, 100);
    
    // Формируем содержание - все строки, кроме первой
    let description = contentLines.slice(1).join('\n').trim();
    
    // Если содержание пустое, используем заголовок как содержание
    if (!description) {
      description = title;
    }
    
    // Загружаем изображение, если есть
    let imagePath = null;
    if (message.media) {
      imagePath = await downloadImage(message);
    }
    
    // Создаем запись в базе данных для модерации
    await NewsNoApprove.create({
      title,
      content: description,
      image: imagePath,
      source: channelInfo.title,
      sourceUrl: `https://t.me/${channelUsername}/${message.id}`,
      brandId: channelInfo.brandId,
      status: 'pending',
      createdAt: new Date()
    });
    
    console.log(`Новость добавлена на модерацию: ${title}`);
  } catch (error) {
    console.error('Ошибка при обработке сообщения:', error);
  }
}

// Функция для запуска клиента
async function startClient() {
  try {
    console.log('Запуск Telegram клиента для парсинга новостей...');
    console.log(`API_ID: ${API_ID}, тип: ${typeof API_ID}`);
    
    // Подключаемся к Telegram API
    await client.connect();
    
    // Запускаем процесс авторизации независимо от наличия SESSION_STRING
    console.log('Начинаем процесс авторизации в Telegram...');
    try {
      await client.start({
        phoneNumber: async () => await input.text('Введите номер телефона: '),
        password: async () => await input.text('Введите пароль (если есть): '),
        phoneCode: async () => await input.text('Введите код из SMS: '),
        onError: (err) => console.log('Ошибка авторизации:', err),
      });
    } catch (error) {
      console.error('Ошибка при авторизации:', error);
      throw error;
    }
    
    // Сохраняем строку сессии для будущего использования
    console.log('Строка сессии для сохранения в .env TELEGRAM_SESSION_STRING:');
    console.log(client.session.save());
    
    // Проверяем, что мы авторизованы
    if (!client.connected) {
      throw new Error('Не удалось подключиться к Telegram API. Проверьте учетные данные.');
    }
    
    // Получаем список каналов для мониторинга
    console.log('Проверка доступа к каналам...');
    
    // Отфильтрованный список каналов, к которым удалось получить доступ
    const validChannels = {};
    
    for (const channelUsername of Object.keys(monitoredChannels)) {
      try {
        console.log(`Подписка на события канала ${channelUsername}...`);
        const entity = await client.getEntity(channelUsername);
        console.log(`Успешно получен доступ к каналу ${channelUsername} (ID: ${entity.id})`);
        validChannels[channelUsername] = monitoredChannels[channelUsername];
      } catch (err) {
        console.error(`Ошибка при получении информации о канале ${channelUsername}:`, err);
        console.log(`Убедитесь, что канал ${channelUsername} существует и вы можете его просматривать.`);
        
        // Попробуем альтернативный формат
        try {
          const alternativeName = channelUsername.startsWith('@') ? 
            channelUsername.substring(1) : 
            `@${channelUsername}`;
          
          console.log(`Пробуем альтернативный формат: ${alternativeName}...`);
          const entity = await client.getEntity(alternativeName);
          console.log(`Успешно получен доступ к каналу через альтернативный формат ${alternativeName} (ID: ${entity.id})`);
          
          // Добавляем в список валидных каналов
          validChannels[alternativeName] = monitoredChannels[channelUsername];
          console.log(`Добавлен канал ${alternativeName} в список мониторинга`);
        } catch (alternativeErr) {
          console.error(`Ошибка при получении информации через альтернативный формат:`, alternativeErr);
        }
      }
    }
    
    // Проверяем, есть ли у нас хотя бы один канал для мониторинга
    if (Object.keys(validChannels).length === 0) {
      console.warn('Не удалось подключиться ни к одному каналу! Проверьте настройки и доступы.');
    } else {
      console.log(`Успешно подключено к ${Object.keys(validChannels).length} каналам`);
      
      // Настраиваем обработчик новых сообщений из каналов
      client.addEventHandler(handleNewMessage, new NewMessage({ 
        chats: Object.keys(validChannels) 
      }));
    }
    
    console.log('Клиент успешно запущен и готов получать сообщения из каналов!');
    
    return {
      session: client.session.save(),
      client
    };
  } catch (error) {
    console.error('Ошибка при запуске клиента:', error);
    return null;
  }
}

// Функция для остановки клиента
async function stopClient() {
  if (client && client.connected) {
    await client.disconnect();
    console.log('Telegram клиент остановлен');
  }
}

module.exports = { 
  startClient,
  stopClient,
}; 