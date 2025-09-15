import { authFetch } from './apiUtils';

// Используем authFetch напрямую для запросов к API показов
const makeRequest = async (url, options = {}) => {
  return authFetch(url, options);
};

export const showService = {
  // Получить все доступные показы
  getShows: async () => {
    return makeRequest('/shows');
  },

  // Начать участие в показе
  startShow: async (showId) => {
    return makeRequest(`/shows/${showId}/start`, {
      method: 'POST'
    });
  },

  // Получить информацию о текущем участии
  getParticipation: async (participationId) => {
    return makeRequest(`/shows/participation/${participationId}`);
  },

  // Завершить этап
  completeStage: async (participationId, captchaCompleted = false) => {
    return makeRequest(`/shows/participation/${participationId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ captchaCompleted })
    });
  },

  // Покинуть показ
  abandonShow: async (participationId) => {
    return makeRequest(`/shows/participation/${participationId}/abandon`, {
      method: 'POST'
    });
  }
};