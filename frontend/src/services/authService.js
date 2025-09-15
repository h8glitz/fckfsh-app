import { authFetch } from './apiUtils';

export const authService = {
  loginByTelegramId: async (userData) => {
    console.log('🌐 AuthService: Отправка запроса на авторизацию через Telegram');
    console.log('📤 AuthService: Данные для отправки:', userData);
    const response = await authFetch('/auth/telegram-login', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    console.log('📥 AuthService: Получен ответ от сервера авторизации');
    return response?.data || response;
  },

  checkTelegramUser: async (telegramId) => {
    console.log('🌐 AuthService: Проверка существования пользователя Telegram ID:', telegramId);
    const result = await authFetch(`/auth/check-telegram-user/${telegramId}`);
    console.log('📥 AuthService: Результат проверки пользователя:', result.exists ? 'найден' : 'не найден');
    return result;
  },

  getProfile: async () => {
    console.log('🔍 AuthService: Запрос профиля пользователя');
    const result = await authFetch('/auth/profile');
    console.log('✅ AuthService: Полный ответ API:', result);
    const profileData = result?.data || result;
    console.log('✅ AuthService: Профиль получен:', profileData?.username, '(ID:', profileData?.id, ')');
    return profileData;
  },

  updateProfile: async (profileData) => {
    console.log('🌐 AuthService: Обновление профиля пользователя');
    console.log('📤 AuthService: Данные для обновления:', profileData);
    const result = await authFetch('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
    console.log('📥 AuthService: Профиль обновлен успешно');
    return result;
  },

  getFriends: async (params = {}) => {
    console.log('🌐 AuthService: Запрос списка друзей');
    const queryString = new URLSearchParams(params).toString();
    return await authFetch(`/referral/friends${queryString ? `?${queryString}` : ''}`);
  },

  generateFriendReferralLink: async () => {
    return await authFetch('/referral/code', {
      method: 'GET'
    });
  },

  processReferral: async (referralCode) => {
    return await authFetch('/referral/apply', {
      method: 'POST',
      body: JSON.stringify({ referralCode })
    });
  },

  getReferralStats: async () => {
    return await authFetch('/referral/stats');
  },

  getUserProfile: async (userId) => {
    return await authFetch(`/auth/user-profile/${userId}`);
  },

  getWelcomeModalStatus: async () => {
    return await authFetch('/auth/welcome-modal-status');
  },

  updateWelcomeModalStatus: async () => {
    return await authFetch('/auth/welcome-modal-status', {
      method: 'PUT'
    });
  }
};

export default authService;