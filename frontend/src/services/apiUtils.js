import tokenService from './tokenService';
import { API_BASE_URL } from '../utils/urlConfig';

export const authFetch = async (url, options = {}) => {
  console.log('🌐 ApiUtils: Начало HTTP запроса к', url);
  const token = tokenService.getToken();
  console.log('🔑 ApiUtils: Токен авторизации:', token ? 'найден' : 'отсутствует');
  const headers = { ...options.headers };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    console.log('✅ ApiUtils: Заголовок Authorization добавлен');
  }

  const apiUrl = `${API_BASE_URL}${url.startsWith('/') ? url : `/${url}`}`;
  console.log('🔗 ApiUtils: Полный URL запроса:', apiUrl);
  console.log('📤 ApiUtils: Параметры запроса:', { method: options.method || 'GET', headers });

  try {
    const response = await fetch(apiUrl, { ...options, headers });
    console.log('📥 ApiUtils: Получен ответ со статусом:', response.status, response.statusText);

    if (!response.ok) {
      console.log('❌ ApiUtils: Ошибка HTTP запроса, статус:', response.status);
      let errorData;
      try {
        errorData = await response.json();
        console.log('📄 ApiUtils: Данные ошибки:', errorData);
      } catch (e) {
        errorData = { message: `Ошибка сети: ${response.status} ${response.statusText}` };
        console.log('⚠️ ApiUtils: Не удалось получить данные ошибки, используем стандартное сообщение');
      }
      
      const error = new Error(errorData.message || errorData.error || `Ошибка запроса: ${response.status}`);
      error.status = response.status;
      error.data = errorData;
      console.log('🚨 ApiUtils: Создана ошибка:', error.message);
      throw error;
    }

    const result = response.status === 204 ? null : await response.json();
    console.log('✅ ApiUtils: Успешный ответ получен:', result ? 'с данными' : 'без данных');
    return result;
  } catch (error) {
    if (!error.status) {
      console.error(`🚨 ApiUtils: Критическая ошибка при запросе к ${url}:`, error);
    } else {
      console.log('🔄 ApiUtils: Перебрасываем HTTP ошибку дальше');
    }
    throw error;
  }
};

export const getUserId = async () => {
  try {
    const profile = await authFetch('/auth/profile');
    return profile?.id || null;
  } catch (e) {
    console.error('Ошибка при получении профиля:', e);
    return null;
  }
};