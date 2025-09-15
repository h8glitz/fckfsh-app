// Утилиты для управления авторизацией

/**
 * Проверяет, можно ли выполнить попытку авторизации
 * @param {Object} authState - Состояние авторизации
 * @returns {boolean} - Можно ли выполнить авторизацию
 */
export const canAttemptAuth = (authState) => {
  const {
    isAuthenticated,
    loading,
    isInitialized,
    hasAttemptedThisSession
  } = authState;

  // Строгие проверки для предотвращения повторных вызовов
  if (isAuthenticated) {
    console.log('⏭️ canAttemptAuth: Пользователь уже авторизован');
    return false;
  }
  
  if (loading) {
    console.log('⏭️ canAttemptAuth: Идет процесс загрузки');
    return false;
  }
  
  if (!isInitialized) {
    console.log('⏭️ canAttemptAuth: Система еще не инициализирована');
    return false;
  }
  
  if (hasAttemptedThisSession) {
    console.log('⏭️ canAttemptAuth: Авторизация уже была попытана в этой сессии');
    return false;
  }

  // Проверяем доступность Telegram WebApp
  const telegramAvailable = window.Telegram?.WebApp && 
                           window.Telegram.WebApp.initDataUnsafe?.user;
  
  if (!telegramAvailable) {
    console.log('⏭️ canAttemptAuth: Данные Telegram WebApp недоступны');
    return false;
  }

  console.log('✅ canAttemptAuth: Все условия выполнены, можно выполнить авторизацию');
  return true;
};

/**
 * Извлекает данные пользователя из Telegram WebApp
 * @returns {Object|null} - Данные пользователя или null
 */
export const extractTelegramUserData = () => {
  if (!window.Telegram?.WebApp?.initDataUnsafe?.user) {
    return null;
  }

  const { id, username, first_name, last_name, photo_url, language_code, is_premium } = 
    window.Telegram.WebApp.initDataUnsafe.user;

  return {
    telegramId: id,
    username,
    firstName: first_name,
    lastName: last_name,
    photoUrl: photo_url,
    languageCode: language_code,
    isPremium: is_premium
  };
};

/**
 * Извлекает и обрабатывает реферальный код из start_param
 * @returns {string|null} - Реферальный код или null
 */
export const extractReferralCode = () => {
  const startParam = window.Telegram?.WebApp?.initDataUnsafe?.start_param;
  
  if (!startParam) {
    return null;
  }

  // Обрабатываем различные форматы реферальных кодов
  if (startParam.startsWith('ref_')) {
    return startParam.replace('ref_', '');
  } else if (startParam.startsWith('brand_invite_')) {
    return startParam.replace('brand_invite_', '');
  } else {
    return startParam;
  }
};

/**
 * Создает debounced функцию
 * @param {Function} func - Функция для debounce
 * @param {number} delay - Задержка в миллисекундах
 * @returns {Function} - Debounced функция
 */
export const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(null, args), delay);
  };
};

/**
 * Логирует состояние авторизации для отладки
 * @param {Object} authState - Состояние авторизации
 * @param {string} context - Контекст вызова
 */
export const logAuthState = (authState, context = '') => {
  const prefix = context ? `${context}: ` : '';
  console.log(`📊 ${prefix}Состояние авторизации:`, {
    isAuthenticated: authState.isAuthenticated,
    loading: authState.loading,
    isInitialized: authState.isInitialized,
    hasAttemptedThisSession: authState.hasAttemptedThisSession
  });
};