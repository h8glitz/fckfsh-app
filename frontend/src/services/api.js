import { getReferralCode, clearReferralCode } from '../utils/telegramInitializer.js';
import { getToken, removeToken } from './tokenService';
import axios from 'axios';

import { API_BASE_URL } from '../utils/urlConfig';

// В режиме разработки всегда используем локальный API через прокси
// Режим определяется автоматически на основе переменных окружения
const isDev = import.meta.env.DEV;

// Для отладки выводим адрес API в консоль
console.log(`API базовый URL: ${API_BASE_URL} (${isDev ? 'development' : 'production'} режим)`);

// Флаги для предотвращения повторных запросов при ошибках
const failedEndpoints = new Set();
const MAX_RETRY_ATTEMPTS = 2; // Максимальное количество повторных попыток
const RETRY_DELAY = 5000; // 5 секунд задержка между повторными попытками
let currentRetryAttempts = {};

// Сбросить заблокированные эндпоинты при навигации
window.addEventListener('popstate', () => {
  failedEndpoints.clear();
  currentRetryAttempts = {};
  console.log('Сброс заблокированных эндпоинтов при навигации');
});

// Вспомогательная функция для выполнения запросов с авторизацией
const authFetch = async (url, options = {}) => {
  // ДИАГНОСТИКА: логируем КАЖДЫЙ вызов authFetch
  const fetchId = `fetch-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  console.log(`🌐 [${fetchId}] authFetch ВЫЗВАН для ${url}`, new Error().stack.split('\n')[2]);

  // Получаем токен через tokenService
  const token = getToken();

  // Логируем токен для отладки
  if (url.includes('/profile') || url.includes('/telegram-login')) {
    console.log(`Токен авторизации: ${token ? token.substring(0, 15) + '...' : 'отсутствует'}`);
  }

  const headers = {
    ...options.headers,
  };

  // Не устанавливаем Content-Type для FormData, браузер сделает это сам с нужным boundary
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  } else {
    // Для FormData удаляем Content-Type, но оставляем остальные заголовки (включая Idempotency-Key)
    delete headers['Content-Type'];
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else if (!url.includes('/auth/telegram-login') && !url.includes('/auth/check-telegram-user')) {
    // Если нет токена и это не запрос авторизации, выбрасываем ошибку
    throw new Error('Требуется авторизация: токен отсутствует или имеет неверный формат');
  }

  try {
    // Используем только относительный путь для локальной разработки
    const apiUrl = `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;

    console.log(`🚀 [${fetchId}] ОТПРАВКА fetch к ${apiUrl}`, options.method || 'GET');
    const response = await fetch(apiUrl, {
      ...options,
      headers,
    });
    console.log(`✅ [${fetchId}] ОТВЕТ получен: ${response.status}`);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: `Ошибка запроса: ${response.status} ${response.statusText}`,
      }));

      // Если ошибка авторизации, автоматически удаляем токен
      if (response.status === 401) {
        console.warn('Ошибка авторизации 401, удаляем токен');
        removeToken();
        // Генерируем событие для обновления состояния в AuthContext
        window.dispatchEvent(new Event('tokenRemoved'));
      }

      throw new Error(error.message || `Ошибка запроса: ${response.status}`);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error(`Ошибка при запросе к ${url}:`, error);
    throw error;
  }
};

// Сервис для работы с аутентификацией
export const authService = {
  // Регистрация и авторизация через Telegram ID
  loginByTelegramId: async (userData) => {
    // Проверяем, что userData - объект
    if (typeof userData !== 'object') {
      // Для обратной совместимости, если передали только telegramId и username
      const telegramId = arguments[0];
      const username = arguments[1];
      userData = { telegramId, username };
    }

    // Реферальный код теперь передается через AuthContext, не дублируем логику
    if (userData.referralCode) {
      console.log('Отправляем реферальный код при авторизации:', userData.referralCode);
    }

    // P0 SECURITY: Send initData for HMAC verification (FR-078)
    const tg = window.Telegram?.WebApp;
    const initData = tg?.initData;

    if (!initData) {
      console.warn('⚠️ No Telegram initData available - using legacy unsafe flow');
      // Legacy fallback (insecure, will be removed)
      console.log('Отправка данных для авторизации (legacy):', {
        ...userData,
        telegramId: userData.telegramId ? String(userData.telegramId).substring(0, 4) + '...' : null,
      });
    } else {
      console.log('✅ Отправка безопасных данных с initData (HMAC-подписанные)');
    }

    try {
      // Send cryptographically signed initData to backend
      const requestBody = initData 
        ? { initData } // Secure flow with HMAC signature
        : userData;    // Legacy flow (backward compatibility)

      const data = await authFetch('/auth/telegram-login', {
        method: 'POST',
        body: JSON.stringify(requestBody),
      });

      // Проверяем полученные данные
      if (!data || !data.token) {
        throw new Error('Сервер не вернул токен авторизации');
      }

      console.log('Авторизация успешна, получен токен');
      return data;
    } catch (error) {
      console.error('Детали ошибки авторизации:', error.message);
      throw error;
    }
  },

  // Проверка существования пользователя по Telegram ID
  checkTelegramUser: async (telegramId) => {
    return await authFetch(`/auth/check-telegram-user/${telegramId}`);
  },

  // Получение профиля пользователя
  getProfile: async () => {
    return await authFetch('/auth/profile');
  },

  // Обновление профиля
  updateProfile: async (profileData) => {
    return await authFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },

  // Методы для работы с друзьями (реферальная система)
  getFriends: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return await authFetch(`/referral/friends?${query}`);
  },

  generateFriendReferralLink: async () => {
    const response = await authFetch('/referral/code');
    // Формируем реферальную ссылку в формате Telegram мини-приложения
    const botUsername = import.meta.env.VITE_TELEGRAM_BOT_USERNAME;
    const appName = import.meta.env.VITE_TELEGRAM_APP_NAME;
    // Передаем реферальный код напрямую в параметре startapp
    const telegramLink = `https://t.me/${botUsername}/${appName}?startapp=${response.referralCode}`;
    console.log('Сгенерированная реферальная ссылка:', telegramLink);
    return {
      referralLink: telegramLink,
      referralCode: response.referralCode,
    };
  },

  processReferral: async (referralCode) => {
    return await authFetch('/referral/apply', {
      method: 'POST',
      body: JSON.stringify({ referralCode }),
    });
  },

  getReferralStats: async () => {
    return await authFetch('/referral/stats');
  },

  getUserProfile: async (userId) => {
    return await authFetch(`/users/${userId}`);
  },

  // Новые методы для работы с приветственным модальным окном
  getWelcomeModalStatus: async () => {
    return await authFetch('/users/welcome-modal');
  },

  updateWelcomeModalStatus: async () => {
    return await authFetch('/users/welcome-modal', {
      method: 'POST',
      body: JSON.stringify({ seen: true }),
    });
  },
};

// Сервис для работы с брендами
export const brandService = {
  getAllBrands: async () => {
    console.log('🌐 [brandService] getAllBrands: отправка запроса к /brands');
    const result = await authFetch('/brands');
    console.log('✅ [brandService] getAllBrands: получен ответ:', result);
    return result;
  },

  getUserBrands: async () => {
    return authFetch('/brands/user');
  },

  getBrandById: async (brandId) => {
    return authFetch(`/brands/${brandId}`);
  },

  // Проверка статуса заявки на вступление в бренд
  checkBrandRequestStatus: async (brandId) => {
    return authFetch(`/brands/request-status/${brandId}`);
  },

  createBrand: async (brandData) => {
    const formData = new FormData();

    // Проверяем, что передали правильный объект данных
    if (!brandData || !brandData.name) {
      throw new Error('Название бренда обязательно');
    }

    // Генерируем Idempotency-Key для предотвращения дублирования
    const idempotencyKey = `brand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log('🆔 Создание запроса с Idempotency-Key:', idempotencyKey);

    // Добавляем текстовые поля
    formData.append('name', brandData.name);

    if (brandData.description) {
      formData.append('description', brandData.description);
    }

    // Если передан файл логотипа
    if (brandData.logo instanceof File) {
      formData.append('logo', brandData.logo);
    }

    return authFetch('/brands', {
      method: 'POST',
      body: formData,
      headers: {
        'Idempotency-Key': idempotencyKey, // Добавляем ключ идемпотентности
      },
    });
  },

  updateBrand: async (brandId, brandData) => {
    const formData = new FormData();

    Object.keys(brandData).forEach((key) => {
      formData.append(key, brandData[key]);
    });

    return authFetch(`/brands/${brandId}`, {
      method: 'PUT',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  deleteBrand: async (brandId) => {
    return authFetch(`/brands/${brandId}`, { method: 'DELETE' });
  },

  getBrandStats: async (brandId) => {
    return authFetch(`/brands/${brandId}/stats`);
  },

  inviteUser: async (brandId, userId, role) => {
    return authFetch('/brands/invite', {
      method: 'POST',
      body: JSON.stringify({ brandId, userId, role }),
    });
  },

  getBrandInvites: async (brandId) => {
    return authFetch(`/brands/${brandId}/invites`);
  },

  acceptInvite: async (inviteId) => {
    return authFetch(`/brands/invite/${inviteId}/accept`, { method: 'POST' });
  },

  rejectInvite: async (inviteId) => {
    return authFetch(`/brands/invite/${inviteId}/reject`, { method: 'POST' });
  },

  leaveBrand: async (brandId) => {
    return authFetch(`/brands/${brandId}/leave`, { method: 'POST' });
  },

  improveBrandStat: async (brandId, statType, amount) => {
    return authFetch(`/brands/${brandId}/improve-stat`, {
      method: 'POST',
      body: JSON.stringify({ statType, amount }),
    });
  },

  // Генерация реферальной ссылки для приглашения в бренд
  generateBrandReferralLink: async (brandId, role = 'member') => {
    return authFetch(`/brands/${brandId}/referral/generate`, {
      method: 'POST',
      body: JSON.stringify({ role }),
    });
  },

  // Проверка и принятие реферальной ссылки для вступления в бренд
  processBrandReferralLink: async (referralCode) => {
    return authFetch('/brands/referral/process', {
      method: 'POST',
      body: JSON.stringify({ referralCode }),
    });
  },

  // Отправка заявки на вступление в бренд
  requestJoinBrand: async (brandId, userId) => {
    return authFetch('/brands/join-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brandId, userId }),
    });
  },

  // Одобрение заявки руководителем бренда
  approveMemberRequest: async (inviteId) => {
    return authFetch(`/brands/invite/${inviteId}/approve`, {
      method: 'POST',
    });
  },

  // Отклонение заявки руководителем бренда
  rejectMemberRequest: async (inviteId) => {
    return authFetch(`/brands/invite/${inviteId}/reject-request`, {
      method: 'POST',
    });
  },

  // Удаление участника из бренда
  removeMember: async (memberId) => {
    return authFetch(`/brands/member/${memberId}`, {
      method: 'DELETE',
    });
  },

  // Повышение роли участника бренда
  promoteMember: async (memberId, role) => {
    console.log(`Отправка запроса на изменение роли: memberId=${memberId}, новая роль=${role}`);
    try {
      // Используем основной маршрут вместо обходного
      const response = await authFetch(`/brands/member/${memberId}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role }),
      });
      console.log('Успешно изменена роль, ответ:', response);
      return response;
    } catch (error) {
      console.error('Ошибка при изменении роли:', error);
      throw error;
    }
  },
};

// Сервис для работы с магазином
export const shopService = {
  getShopItems: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return authFetch(`/shop/items${queryParams ? `?${queryParams}` : ''}`);
  },

  purchaseItem: async (itemId, quantity, currencyType = 'coins') => {
    return authFetch('/shop/purchase/item', {
      method: 'POST',
      body: JSON.stringify({
        itemId,
        quantity,
        currency: currencyType, // Указываем валюту для покупки
      }),
    });
  },

  purchasePack: async (packId, currencyType = 'coins') => {
    return authFetch('/shop/purchase/pack', {
      method: 'POST',
      body: JSON.stringify({
        packId,
        currency: currencyType,
      }),
    });
  },

  purchaseDonateCoins: async (donateCoinsPackId) => {
    return authFetch('/shop/purchase/donate-coins', {
      method: 'POST',
      body: JSON.stringify({ donateCoinsPackId }),
    });
  },

  // Новый метод для подтверждения платежа Telegram Stars
  confirmTelegramPayment: async (telegramPaymentChargeId, donateCoinsPackId, payload) => {
    return authFetch('/shop/telegram/payment/webhook', {
      method: 'POST',
      body: JSON.stringify({ telegramPaymentChargeId, donateCoinsPackId, payload }),
    });
  },

  getItemDetails: async (itemId) => {
    return authFetch(`/shop/item/${itemId}`);
  },

  // Метод для получения статуса магазина (например, время следующего обновления)
  getShopStatus: async () => {
    return authFetch('/shop/status');
  },

  // Метод для обновления товаров магазина (только для админов)
  adminRefreshShopItems: async () => {
    return authFetch('/shop/admin/refresh-items', {
      method: 'POST',
    });
  },

  addItemToShop: async (itemData) => {
    const formData = new FormData();

    Object.keys(itemData).forEach((key) => {
      formData.append(key, itemData[key]);
    });

    return authFetch('/shop/item', {
      method: 'POST',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },
};

// Сервис для работы с предметами пользователя
export const userItemService = {
  getUserInventory: async (filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return authFetch(`/user-items/inventory${queryParams ? `?${queryParams}` : ''}`);
  },
  // Получение инвентаря указанного пользователя
  getUserInventoryByUser: async (userId, filters = {}) => {
    const queryParams = new URLSearchParams(filters).toString();
    return authFetch(`/user-items/inventory/${userId}${queryParams ? `?${queryParams}` : ''}`);
  },

  // Получение конкретного предмета пользователя по ID
  getUserItemById: async (userItemId, userId = null) => {
    try {
      // Если указан ID пользователя, получаем предмет из инвентаря этого пользователя
      if (userId) {
        const inventory = await authFetch(`/user-items/inventory/${userId}`);
        return inventory.find((item) => item.id === userItemId);
      } else {
        // Иначе получаем предмет из инвентаря текущего пользователя
        const inventory = await authFetch('/user-items/inventory');
        return inventory.find((item) => item.id === userItemId);
      }
    } catch (error) {
      console.error('Ошибка при получении предмета:', error);
      return null;
    }
  },

  toggleEquipItem: async (userItemId, equip) => {
    return authFetch(`/user-items/toggle-equip/${userItemId}`, {
      method: 'POST',
      body: JSON.stringify({ equip }),
    });
  },

  getUserEquippedItems: async (userId) => {
    return authFetch(`/user-items/equipped/${userId}`);
  },

  discardItem: async (userItemId, quantity) => {
    return authFetch(`/user-items/discard/${userItemId}`, {
      method: 'POST',
      body: JSON.stringify({ quantity }),
    });
  },

  transferItem: async (userItemId, receiverId, quantity) => {
    return authFetch(`/user-items/transfer/${userItemId}`, {
      method: 'POST',
      body: JSON.stringify({ receiverId, quantity }),
    });
  },
};

// Сервис для работы с новостями
export const newsService = {
  getAllNews: async (limit = 10, offset = 0, brandId) => {
    let queryParams = `?limit=${limit}&offset=${offset}`;
    if (brandId) queryParams += `&brandId=${brandId}`;

    return authFetch(`/news${queryParams}`);
  },

  getNewsById: async (newsId) => {
    return authFetch(`/news/${newsId}`);
  },

  createNews: async (newsData) => {
    const formData = new FormData();

    Object.keys(newsData).forEach((key) => {
      formData.append(key, newsData[key]);
    });

    return authFetch('/news', {
      method: 'POST',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  updateNews: async (newsId, newsData) => {
    const formData = new FormData();

    Object.keys(newsData).forEach((key) => {
      formData.append(key, newsData[key]);
    });

    return authFetch(`/news/${newsId}`, {
      method: 'PUT',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  deleteNews: async (newsId) => {
    return authFetch(`/news/${newsId}`, { method: 'DELETE' });
  },

  // Обновленный метод для лайков
  toggleLikeNews: async (newsId) => {
    return authFetch(`/news/${newsId}/like`, {
      method: 'POST',
    });
  },

  // Метод для проверки, поставил ли пользователь лайк
  checkUserLike: async (newsId) => {
    return authFetch(`/news/${newsId}/like`);
  },

  // Метод для увеличения счетчика просмотров
  incrementViews: async (newsId) => {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
    };

    // Добавляем токен авторизации, если пользователь авторизован
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return fetch(`${API_BASE_URL}/news/${newsId}/view`, {
      method: 'POST',
      headers,
    }).then((response) => {
      if (!response.ok) {
        throw new Error('Ошибка при увеличении счетчика просмотров');
      }
      return response.json();
    });
  },

  // Методы для работы с комментариями
  getComments: async (newsId) => {
    return authFetch(`/news/${newsId}/comments`);
  },

  addComment: async (newsId, content, parentId = null) => {
    try {
      const response = await authFetch(`/news/${newsId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: content.trim(), parentId }),
      });

      // Добавляем временную метку для отслеживания дубликатов
      if (response) {
        response._clientTimestamp = Date.now();
      }

      return response;
    } catch (error) {
      console.error('Ошибка при добавлении комментария:', error);
      throw error;
    }
  },

  updateComment: async (commentId, content) => {
    return authFetch(`/news/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  },

  deleteComment: async (commentId) => {
    return authFetch(`/news/comments/${commentId}`, {
      method: 'DELETE',
    });
  },
};

// Сервис для работы с играми
export const gameService = {
  getAvailableGames: async () => {
    return authFetch('/games');
  },

  startClickerGame: async () => {
    return authFetch('/games/clicker/start', { method: 'POST' });
  },

  registerClick: async (gameId) => {
    return authFetch(`/games/clicker/${gameId}/click`, { method: 'POST' });
  },

  finishClickerGame: async (gameId) => {
    return authFetch(`/games/clicker/${gameId}/finish`, { method: 'POST' });
  },

  startBrandGame: async (brandId, gameType) => {
    return authFetch('/games/brand/start', {
      method: 'POST',
      body: JSON.stringify({ brandId, gameType }),
    });
  },

  performBrandGameAction: async (gameId, actionType, actionValue) => {
    return authFetch(`/games/brand/${gameId}/action`, {
      method: 'POST',
      body: JSON.stringify({ actionType, actionValue }),
    });
  },

  getUserGames: async (status) => {
    const queryParams = status ? `?status=${status}` : '';
    return authFetch(`/games/user${queryParams}`);
  },

  getUserGameStats: async () => {
    return authFetch('/games/user/stats');
  },
};

// Сервис для работы с пользователями
export const userService = {
  searchUsers: async (searchTerm) => {
    return await authFetch(`/users?search=${encodeURIComponent(searchTerm)}`);
  },

  // Новые методы для получения награды
  claimReward: async (language) => {
    return await authFetch('/users/claim-reward', {
      method: 'POST',
      body: JSON.stringify({ language }),
    });
  },

  checkRewardStatus: async () => {
    return await authFetch('/users/reward-status');
  },

  // Методы для работы со статусом трейдов
  updateTradeStatus: async (canReceiveTrades) => {
    return await authFetch('/users/trade-status', {
      method: 'POST',
      body: JSON.stringify({ canReceiveTrades }),
    });
  },

  getTradeStatus: async () => {
    return await authFetch('/users/trade-status');
  },
};

// Сервис для работы с обменом
export const tradeService = {
  getUserTrades: async () => {
    return authFetch('/trades');
  },

  getTradeById: async (tradeId) => {
    return authFetch(`/trades/${tradeId}`);
  },

  createTrade: async (tradeData) => {
    // Удаляем поля initiatorCoins и receiverCoins, если они есть
    const { initiatorCoins, receiverCoins, ...cleanedData } = tradeData;

    return authFetch('/trades', {
      method: 'POST',
      body: JSON.stringify(cleanedData),
    });
  },

  acceptTrade: async (tradeId) => {
    return authFetch(`/trades/${tradeId}/accept`, { method: 'POST' });
  },

  rejectTrade: async (tradeId) => {
    return authFetch(`/trades/${tradeId}/reject`, { method: 'POST' });
  },

  cancelTrade: async (tradeId) => {
    return authFetch(`/trades/${tradeId}/cancel`, { method: 'POST' });
  },

  // Добавляем методы для получения отдельно отправленных и полученных трейдов
  getSentTrades: async () => {
    try {
      const trades = await authFetch('/trades');

      // Получаем ID пользователя из токена или из контекста
      let userId = null;

      // Пытаемся получить данные пользователя из localStorage
      const userDataStr = localStorage.getItem('user');
      if (userDataStr) {
        try {
          const userData = JSON.parse(userDataStr);
          if (userData && userData.id) {
            userId = userData.id;
          }
        } catch (e) {
          console.error('Ошибка при парсинге данных пользователя:', e);
        }
      }

      // Если ID пользователя не найден, запрашиваем профиль
      if (!userId) {
        try {
          const profile = await authFetch('/auth/profile');
          if (profile && profile.id) {
            userId = profile.id;
          }
        } catch (e) {
          console.error('Ошибка при получении профиля:', e);
        }
      }

      // Если ID все еще не найден, возвращаем пустой массив
      if (!userId) {
        console.warn('Не удалось определить ID пользователя для фильтрации трейдов');
        return [];
      }

      // Фильтруем только отправленные пользователем АКТИВНЫЕ трейды
      return trades.filter(
        (trade) => trade.initiator && trade.initiator.id === userId && trade.status === 'pending' // Только ожидающие трейды
      );
    } catch (error) {
      console.error('Ошибка при получении отправленных трейдов:', error);
      return [];
    }
  },

  getReceivedTrades: async () => {
    try {
      const trades = await authFetch('/trades');

      // Получаем ID пользователя из токена или из контекста
      let userId = null;

      // Пытаемся получить данные пользователя из localStorage
      const userDataStr = localStorage.getItem('user');
      if (userDataStr) {
        try {
          const userData = JSON.parse(userDataStr);
          if (userData && userData.id) {
            userId = userData.id;
          }
        } catch (e) {
          console.error('Ошибка при парсинге данных пользователя:', e);
        }
      }

      // Если ID пользователя не найден, запрашиваем профиль
      if (!userId) {
        try {
          const profile = await authFetch('/auth/profile');
          if (profile && profile.id) {
            userId = profile.id;
          }
        } catch (e) {
          console.error('Ошибка при получении профиля:', e);
        }
      }

      // Если ID все еще не найден, возвращаем пустой массив
      if (!userId) {
        console.warn('Не удалось определить ID пользователя для фильтрации трейдов');
        return [];
      }

      // Фильтруем только полученные пользователем АКТИВНЫЕ трейды
      return trades.filter(
        (trade) => trade.receiver && trade.receiver.id === userId && trade.status === 'pending' // Только ожидающие трейды
      );
    } catch (error) {
      console.error('Ошибка при получении полученных трейдов:', error);
      return [];
    }
  },
};

// Сервис для административных функций
export const adminService = {
  // Получение всех предметов с пагинацией и поиском
  getAllItems: async (page = 1, limit = 10, search = '') => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (search && search.trim()) params.append('search', search.trim());
    return authFetch(`/admin/items?${params.toString()}`);
  },

  // Получение предмета по ID
  getItemById: async (itemId) => {
    return authFetch(`/admin/items/${itemId}`);
  },

  // Создание нового предмета
  createItem: async (itemData) => {
    // Валидация на клиенте перед отправкой
    if (!itemData.name || itemData.name.trim().length === 0) {
      throw new Error('Название предмета не может быть пустым');
    }

    if (itemData.name.trim().length > 255) {
      throw new Error('Название предмета не может быть длиннее 255 символов');
    }

    const formData = new FormData();

    // Добавление текстовых полей
    Object.keys(itemData).forEach((key) => {
      // Пропускаем файлы, они добавляются отдельно
      if (key !== 'image' && key !== 'model3d') {
        let value = itemData[key];
        // Обрезаем пробелы для строковых полей
        if (typeof value === 'string') {
          value = value.trim();
        }
        formData.append(key, value);
      }
    });

    // Добавление файлов
    if (itemData.image) {
      formData.append('image', itemData.image);
    }

    if (itemData.model3d) {
      formData.append('model3d', itemData.model3d);
    }

    // Отправка запроса через authFetch
    return authFetch('/admin/items', {
      method: 'POST',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  // Выдача предмета пользователю
  giveItemToUser: async (itemId, username, quantity = 1) => {
    return authFetch('/admin/give-item', {
      method: 'POST',
      body: JSON.stringify({ itemId, username, quantity }),
    });
  },

  // Обновление предмета
  updateItem: async (itemId, itemData) => {
    const formData = new FormData();

    // Добавление текстовых полей
    Object.keys(itemData).forEach((key) => {
      if (key !== 'image' && key !== 'model3d') {
        formData.append(key, itemData[key]);
      }
    });

    // Добавление файлов
    if (itemData.image) {
      formData.append('image', itemData.image);
    }

    if (itemData.model3d) {
      formData.append('model3d', itemData.model3d);
    }

    // Отправка запроса через authFetch
    return authFetch(`/admin/items/${itemId}`, {
      method: 'PUT',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  // Удаление предмета
  deleteItem: async (itemId) => {
    return authFetch(`/admin/items/${itemId}`, { method: 'DELETE' });
  },

  // Получение всех новостей, ожидающих модерации
  getNewsForModeration: async () => {
    return authFetch('/news/moderation/pending');
  },

  // Получение конкретной новости на модерации по ID
  getNewsNoApproveById: async (id) => {
    return authFetch(`/admin/news-noapprove/${id}`);
  },

  // Получение всех одобренных новостей
  getAllApprovedNews: async () => {
    return authFetch('/news?limit=100');
  },

  // Обновление новости на модерации
  updateNewsNoApprove: async (id, newsData) => {
    const formData = new FormData();

    Object.keys(newsData).forEach((key) => {
      if (key !== 'image') {
        formData.append(key, newsData[key]);
      }
    });

    if (newsData.image instanceof File) {
      formData.append('image', newsData.image);
    }

    return authFetch(`/news/moderation/${id}`, {
      method: 'PUT',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  // Одобрение новости
  approveNews: async (id, category) => {
    return authFetch(`/news/moderate/${id}`, {
      method: 'POST',
      body: JSON.stringify({ approved: true, category }),
    });
  },

  // Отклонение новости
  rejectNews: async (id, rejectionReason) => {
    return authFetch(`/news/moderate/${id}`, {
      method: 'POST',
      body: JSON.stringify({ approved: false, rejectionReason }),
    });
  },

  // Создание новости (вручную)
  createNews: async (newsData) => {
    const formData = new FormData();

    Object.keys(newsData).forEach((key) => {
      if (key !== 'image') {
        formData.append(key, newsData[key]);
      }
    });

    if (newsData.image) {
      formData.append('image', newsData.image);
    }

    return authFetch('/news', {
      method: 'POST',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  // Обновление новости
  updateNews: async (newsId, newsData) => {
    const formData = new FormData();

    Object.keys(newsData).forEach((key) => {
      if (key !== 'image') {
        formData.append(key, newsData[key]);
      }
    });

    if (newsData.image instanceof File) {
      formData.append('image', newsData.image);
    }

    return authFetch(`/news/${newsId}`, {
      method: 'PUT',
      body: formData,
      headers: {}, // Удаляем content-type для FormData
    });
  },

  // Удаление новости
  deleteNews: async (newsId) => {
    return authFetch(`/news/${newsId}`, { method: 'DELETE' });
  },

  // Методы для работы с пользователями

  // Получение всех пользователей
  getAllUsers: async (page = 1, limit = 20, search = '') => {
    const params = new URLSearchParams();
    params.append('page', page);
    params.append('limit', limit);
    if (search && search.trim()) params.append('search', search.trim());
    return authFetch(`/admin/users?${params.toString()}`);
  },

  // Изменение роли пользователя
  changeUserRole: async (userId, role) => {
    return authFetch(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },

  // Бан пользователя
  banUser: async (userId, reason, duration) => {
    return authFetch(`/admin/users/${userId}/ban`, {
      method: 'POST',
      body: JSON.stringify({ reason, duration }),
    });
  },

  // Разбан пользователя
  unbanUser: async (userId) => {
    return authFetch(`/admin/users/${userId}/unban`, {
      method: 'POST',
    });
  },

  // Удаление пользователя
  deleteUser: async (userId) => {
    return authFetch(`/admin/users/${userId}`, {
      method: 'DELETE',
    });
  },

  // Получение статистики пользователей
  getUserStats: async () => {
    return authFetch('/admin/users/stats');
  },
};

// Методы для работы с мини-играми

// Получить статусы кулдаунов всех игр
export const getGameCooldowns = async () => {
  try {
    console.log('Запрашиваем кулдауны игр');
    const response = await authFetch('/games/cooldowns');
    console.log('Получены данные о кулдаунах:', response);
    return { data: response }; // Для совместимости с axios
  } catch (error) {
    console.error('Ошибка при получении кулдаунов игр:', error);
    throw error;
  }
};

// Начать мини-игру (Typer, Match или GemFever)
export const startMiniGame = async (gameId) => {
  try {
    console.log(`Отправляем запрос на запуск игры с ID=${gameId}`);
    const response = await authFetch('/games/start', {
      method: 'POST',
      body: JSON.stringify({ gameId }),
    });
    console.log('Игра успешно запущена:', response);
    return { data: response }; // Для совместимости с axios
  } catch (error) {
    console.error(`Ошибка при запуске игры ID=${gameId}:`, error.message);
    throw error;
  }
};

// Завершить мини-игру и получить награду
export const finishMiniGame = async (gameId, score) => {
  try {
    console.log(`Отправляем запрос на завершение игры с ID=${gameId}, score=${score}`);
    const response = await authFetch('/games/finish', {
      method: 'POST',
      body: JSON.stringify({ gameId, score }),
    });
    console.log('Игра успешно завершена, получена награда:', response);
    return { data: response }; // Для совместимости с axios
  } catch (error) {
    console.error(`Ошибка при завершении игры ID=${gameId}:`, error.message);
    throw error;
  }
};

// Сервис для предварительной загрузки 3D моделей
export const preloadService = {
  // Кэш загруженных моделей (для использования между вызовами)
  modelCache: {},
  babylonObjects: {},
  sceneUrl: null, // Кэш для Scene.glb URL

  // Установка колбэков для управления кэшем из контекста
  setContextCallbacks(addModel, setAvatarData) {
    this.addLoadedModelToContext = addModel;
    this.setAvatarModelData = setAvatarData;
  },

  // Получение URL Scene.glb из S3
  getSceneUrl: async () => {
    if (preloadService.sceneUrl) {
      console.log('[preloadService] Returning cached Scene.glb URL:', preloadService.sceneUrl);
      return preloadService.sceneUrl;
    }

    try {
      console.log('[preloadService] Fetching Scene.glb from /api/files/system/Scene.glb');
      const fileData = await fileService.getSystemFile('Scene.glb');
      console.log('[preloadService] Got Scene.glb response:', fileData);

      if (fileData && fileData.url) {
        preloadService.sceneUrl = fileData.url;
        console.log('[preloadService] Cached Scene.glb URL:', preloadService.sceneUrl);
        return preloadService.sceneUrl;
      } else {
        console.error('[preloadService] Invalid response from fileService:', fileData);
        throw new Error('Invalid response from fileService.getSystemFile');
      }
    } catch (error) {
      console.error('[preloadService] Failed to get Scene.glb URL from S3:', error);
      // Don't use local fallback - all files are in S3 now
      throw error;
    }
  },

  // Функция для получения списка доступных 3D-моделей
  getAvailableModels: async () => {
    try {
      const response = await authFetch('/items/models/list');
      if (!response.ok) {
        throw new Error('Ошибка при получении списка 3D-моделей');
      }
      return await response.json();
    } catch (error) {
      console.warn('Эндпоинт списка моделей недоступен, используем базовый набор', error);
      // Получаем Scene.glb URL из S3
      const sceneUrl = await preloadService.getSceneUrl();
      return {
        models: [
          { path: sceneUrl, type: 'model', priority: 100 },
          // Не включаем SVG, так как они должны загружаться отдельно
        ],
        error: true,
      };
    }
  },

  // Загрузка моделей с помощью Babylon.js AssetManager
  preloadModels: async (modelsList = [], onProgress, onComplete) => {
    return new Promise((resolve, reject) => {
      try {
        // Разделяем ресурсы на модели и изображения
        const models = Array.isArray(modelsList)
          ? modelsList.filter(
              (item) =>
                (item.type === 'model' ||
                  !item.type ||
                  (typeof item === 'string' && item.endsWith('.glb'))) &&
                // Исключаем SVG файлы из загрузки через Babylon
                !(typeof item === 'string' && item.endsWith('.svg'))
            )
          : [];

        const images = Array.isArray(modelsList)
          ? modelsList.filter(
              (item) =>
                item.type === 'image' ||
                (typeof item === 'string' &&
                  (item.endsWith('.png') ||
                    item.endsWith('.jpg') ||
                    item.endsWith('.webp') ||
                    item.endsWith('.svg')))
            )
          : [];

        // Счетчики для отслеживания общего прогресса
        let totalAssets = models.length + images.length;
        let loadedAssets = 0;
        let failedAssets = [];

        // Функция обновления прогресса
        const updateProgress = () => {
          const progress = Math.floor((loadedAssets / totalAssets) * 100);
          if (onProgress) onProgress(progress, totalAssets - loadedAssets, totalAssets);

          // Проверяем, все ли ресурсы загружены
          if (loadedAssets === totalAssets) {
            if (failedAssets.length === 0) {
              if (onComplete) onComplete([]);
              resolve({ success: true });
            } else {
              console.warn('Некоторые ресурсы не удалось загрузить:', failedAssets);
              // Продолжаем работу даже при ошибках, но записываем их
              if (onComplete) onComplete(failedAssets);
              resolve({
                success: true,
                warning: 'Не удалось загрузить некоторые ресурсы',
                failedModels: failedAssets,
              });
            }
          }
        };

        // Если нет ресурсов для загрузки, завершаем сразу
        if (totalAssets === 0) {
          if (onComplete) onComplete([]);
          resolve({ success: true });
          return;
        }

        // Загрузка 3D-моделей с помощью Babylon.js
        if (models.length > 0) {
          // Создаем временный канвас для Babylon.js
          const tempCanvas = document.createElement('canvas');
          tempCanvas.style.display = 'none';
          document.body.appendChild(tempCanvas);

          // Инициализируем движок и сцену
          const engine = new BABYLON.Engine(tempCanvas, true);
          const scene = new BABYLON.Scene(engine);

          // Создаем AssetManager
          const assetManager = new BABYLON.AssetsManager(scene);
          assetManager.useDefaultLoadingScreen = false;

          // Добавляем задачи загрузки для каждой модели
          models.forEach((model) => {
            const modelPath = typeof model === 'string' ? model : model.path;

            // Проверяем, не загружена ли модель уже
            if (preloadService.modelCache[modelPath]) {
              console.log(`Model ${modelPath} уже загружена, используем из кэша`);
              loadedAssets++;
              updateProgress();
              return;
            }

            // Попытка загрузки через meshTask
            try {
              // Правильно разбираем путь для SceneLoader
              const lastSlashIndex = modelPath.lastIndexOf('/');
              const rootUrl =
                lastSlashIndex !== -1 ? modelPath.substring(0, lastSlashIndex + 1) : '';
              const filename =
                lastSlashIndex !== -1 ? modelPath.substring(lastSlashIndex + 1) : modelPath;

              const task = assetManager.addMeshTask(
                modelPath, // Имя задачи
                null,
                rootUrl, // rootUrl - все что до последнего слеша
                filename // filename - имя файла после последнего слеша
              );

              task.onSuccess = (task) => {
                const { loadedMeshes, loadedSkeletons } = task;
                // Сохраняем загруженную модель в кэш
                preloadService.modelCache[modelPath] = {
                  meshes: loadedMeshes,
                  skeletons: loadedSkeletons,
                };

                // Если это основная модель аватара, сохраняем её отдельно
                // Проверяем по имени файла (работает и с S3 URL и с локальным путём)
                const isSceneModel = modelPath.includes('Scene.glb');
                if (isSceneModel && preloadService.setAvatarModelData) {
                  preloadService.setAvatarModelData(loadedMeshes, loadedSkeletons, scene);
                  // Сохраняем сцену для использования в будущем
                  preloadService.babylonObjects.scene = scene;
                  preloadService.babylonObjects.engine = engine;
                }

                // Если есть колбэк для добавления модели в контекст, вызываем его
                if (preloadService.addLoadedModelToContext) {
                  preloadService.addLoadedModelToContext(modelPath, {
                    meshes: loadedMeshes,
                    skeletons: loadedSkeletons,
                  });
                }

                loadedAssets++;
                updateProgress();
              };

              task.onError = () => {
                console.error(`Ошибка загрузки модели ${modelPath}`);
                failedAssets.push(modelPath);
                loadedAssets++;
                updateProgress();
              };
            } catch (e) {
              console.error('Ошибка при создании задачи загрузки модели:', e);
              // Ошибка при создании задачи считается как завершенная задача
              failedAssets.push(modelPath);
              loadedAssets++;
            }
          });

          // Обработчик завершения загрузки моделей
          assetManager.onFinish = () => {
            // НЕ очищаем ресурсы Babylon.js, так как они нужны для Main
            // Сохраняем их в контексте для использования в Main

            // Если нет изображений для загрузки, завершаем здесь
            if (images.length === 0) {
              updateProgress();
            }
          };

          // Запускаем загрузку моделей
          assetManager.load();
        }

        // Загрузка изображений
        if (images.length > 0) {
          images.forEach((imageItem) => {
            const imagePath = typeof imageItem === 'string' ? imageItem : imageItem.path;

            // Проверяем, не загружено ли изображение уже
            if (preloadService.modelCache[imagePath]) {
              loadedAssets++;
              updateProgress();
              return;
            }

            const img = new Image();

            img.onload = () => {
              // Сохраняем загруженное изображение в кэш
              preloadService.modelCache[imagePath] = { image: img };

              // Если есть колбэк для добавления изображения в контекст, вызываем его
              if (preloadService.addLoadedModelToContext) {
                preloadService.addLoadedModelToContext(imagePath, { image: img });
              }

              loadedAssets++;
              updateProgress();
            };

            img.onerror = () => {
              console.error(`Ошибка загрузки изображения ${imagePath}`);
              failedAssets.push(imagePath);
              loadedAssets++;
              updateProgress();
            };

            // Начинаем загрузку
            img.src = imagePath;
          });
        }
      } catch (error) {
        console.error('Ошибка при предварительной загрузке ресурсов:', error);
        reject({ success: false, error: error.message });
      }
    });
  },

  // Получение загруженной модели из кэша
  getModel: (modelPath) => {
    return preloadService.modelCache[modelPath] || null;
  },

  // Очистка кэша моделей
  clearCache: () => {
    preloadService.modelCache = {};
  },

  // Сохранение состояния загрузки в IndexedDB
  saveLoadingState: async (loadingData) => {
    try {
      // Проверяем поддержку IndexedDB
      if (!window.indexedDB) {
        console.warn('Браузер не поддерживает IndexedDB, используем localStorage');
        localStorage.setItem(
          'modelLoadingState',
          JSON.stringify({
            ...loadingData,
            timestamp: Date.now(),
          })
        );
        return true;
      }

      // Открываем или создаем базу данных (без указания версии)
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('FCKFSHModelsCache');

        request.onupgradeneeded = (event) => {
          const db = event.target.result;
          if (!db.objectStoreNames.contains('loadingState')) {
            db.createObjectStore('loadingState', { keyPath: 'id' });
          }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
          console.error('Ошибка при открытии IndexedDB:', request.error);
          reject(request.error);
        };
      });

      // Проверяем существование хранилища объектов
      if (!db.objectStoreNames.contains('loadingState')) {
        // Используем запасной вариант - localStorage
        localStorage.setItem(
          'modelLoadingState',
          JSON.stringify({
            ...loadingData,
            timestamp: Date.now(),
          })
        );
        db.close();
        return true;
      }

      // Сохраняем данные
      try {
        const transaction = db.transaction(['loadingState'], 'readwrite');
        const store = transaction.objectStore('loadingState');

        const data = {
          id: 'currentState',
          ...loadingData,
          timestamp: Date.now(),
        };

        const request = store.put(data);

        await new Promise((resolve, reject) => {
          request.onsuccess = () => resolve();
          request.onerror = () => reject(request.error);

          transaction.oncomplete = () => db.close();
          transaction.onerror = (event) => {
            console.error('Ошибка транзакции:', event);
            db.close();
            reject(event);
          };
        });

        return true;
      } catch (err) {
        db.close();
        throw err;
      }
    } catch (error) {
      console.error('Ошибка при сохранении состояния загрузки:', error);
      // Запасной вариант - используем localStorage
      try {
        localStorage.setItem(
          'modelLoadingState',
          JSON.stringify({
            ...loadingData,
            timestamp: Date.now(),
          })
        );
      } catch (e) {
        console.error('Не удалось сохранить состояние даже в localStorage:', e);
      }
      return false;
    }
  },

  // Получение сохраненного состояния загрузки
  getLoadingState: async () => {
    try {
      // Проверяем поддержку IndexedDB
      if (!window.indexedDB) {
        console.warn('Браузер не поддерживает IndexedDB, используем localStorage');
        const data = localStorage.getItem('modelLoadingState');
        return data ? JSON.parse(data) : null;
      }

      // Открываем базу данных (без указания версии)
      const db = await new Promise((resolve, reject) => {
        const request = indexedDB.open('FCKFSHModelsCache');

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
          console.error('Ошибка при открытии IndexedDB:', request.error);
          reject(request.error);
        };
      });

      // Проверяем существование хранилища объектов
      if (!db.objectStoreNames.contains('loadingState')) {
        db.close();
        // Используем запасной вариант - localStorage
        const data = localStorage.getItem('modelLoadingState');
        return data ? JSON.parse(data) : null;
      }

      // Получаем данные
      try {
        const transaction = db.transaction(['loadingState'], 'readonly');
        const store = transaction.objectStore('loadingState');

        const request = store.get('currentState');

        const result = await new Promise((resolve, reject) => {
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });

        db.close();
        return result;
      } catch (err) {
        db.close();
        throw err;
      }
    } catch (error) {
      console.error('Ошибка при получении состояния загрузки:', error);
      // Запасной вариант - используем localStorage
      const data = localStorage.getItem('modelLoadingState');
      return data ? JSON.parse(data) : null;
    }
  },
};

// Функция для публичных API запросов (не требует авторизации)
const publicFetch = async (url, options = {}) => {
  const fetchId = `public-fetch-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  console.log(`🌐 [${fetchId}] publicFetch ВЫЗВАН для ${url}`);

  const headers = {
    ...options.headers,
  };

  // Не устанавливаем Content-Type для FormData
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  } else {
    delete headers['Content-Type'];
  }

  try {
    const apiUrl = `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
    console.log(`🚀 [${fetchId}] ОТПРАВКА fetch к ${apiUrl}`, options.method || 'GET');

    const response = await fetch(apiUrl, {
      ...options,
      headers,
    });

    console.log(`✅ [${fetchId}] ОТВЕТ получен: ${response.status}`);

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: `Ошибка запроса: ${response.status} ${response.statusText}`,
      }));
      throw new Error(error.message || `Ошибка запроса: ${response.status}`);
    }

    if (response.status === 204) {
      return null;
    }

    return response.json();
  } catch (error) {
    console.error(`Ошибка при запросе к ${url}:`, error);
    throw error;
  }
};

// Экспортируем authFetch и publicFetch для использования в других сервисах
export { authFetch, publicFetch };

// Сервис для работы с Telegram Stars
export const telegramStarsService = {
  // Получение доступных пакетов Stars
  getPackages: async () => {
    return authFetch('/shop/stars/packages');
  },

  // Создание инвойса для покупки
  createInvoice: async (packageType) => {
    return authFetch('/shop/stars/create-invoice', {
      method: 'POST',
      body: JSON.stringify({ packageType }),
    });
  },

  // Проверка статуса платежа (если нужно)
  checkPaymentStatus: async (paymentId) => {
    return authFetch(`/shop/stars/payment-status/${paymentId}`);
  },
};

// Сервис для работы с файлами (S3)
export const fileService = {
  // Получение системного файла (Scene.glb и др.)
  getSystemFile: async (filename) => {
    try {
      const apiUrl = `${API_BASE_URL}/files/system/${filename}`;
      console.log('[fileService] Fetching system file from:', apiUrl);

      const response = await fetch(apiUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch system file: ${filename} (status: ${response.status})`);
      }
      const data = await response.json();
      console.log('[fileService] Got response:', data);

      return data.success ? data.data : null;
    } catch (error) {
      console.error('[fileService] Error fetching system file:', error);
      // Don't use fallback - all files are in S3 now
      throw error;
    }
  },
};

// Экспортируем все сервисы
export const api = {
  authService,
  brandService,
  shopService,
  userItemService,
  newsService,
  gameService,
  tradeService,
  userService,
  adminService,
  telegramStarsService,
  fileService,
};

// Экспорт по умолчанию для обратной совместимости
export default api;
