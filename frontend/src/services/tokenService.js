class TokenService {
  constructor() {
    this.token = null;
    this.listeners = new Set();
    this.isInitialized = false;
    this.isNotifying = false; // Флаг для предотвращения циклических уведомлений
    
    // Используем sessionStorage для Telegram Mini Apps
    this.initializeToken();
  }

  initializeToken() {
    if (this.isInitialized) return;
    
    // Для Telegram Mini Apps используем sessionStorage
    try {
      if (window.Telegram?.WebApp && typeof Storage !== 'undefined') {
        const savedToken = sessionStorage.getItem('telegram_auth_token');
        if (savedToken) {
          console.log('TokenService: Восстановлен токен из sessionStorage');
          this.token = savedToken;
        } else {
          console.log('TokenService: Токен в sessionStorage не найден');
        }
      } else {
        console.log('TokenService: Инициализация без sessionStorage (не Telegram WebApp)');
      }
    } catch (error) {
      console.error('TokenService: Ошибка при инициализации:', error);
    }
    
    this.isInitialized = true;
  }

  // Возвращаем токен из памяти, при отсутствии — пробуем восстановить из sessionStorage
  getToken() {
    // Если токен отсутствует в памяти, пробуем лениво восстановить его из sessionStorage
    if (!this.token) {
      try {
        if (window.Telegram?.WebApp && typeof Storage !== 'undefined') {
          const savedToken = sessionStorage.getItem('telegram_auth_token');
          if (savedToken) {
            console.log('TokenService: Ленивая загрузка токена из sessionStorage');
            this.token = savedToken;
          }
        }
      } catch (error) {
        console.error('TokenService: Ошибка при ленивой загрузке токена:', error);
      }
    }

    console.log('🔍 TokenService: Запрос токена, статус:', this.token ? 'найден' : 'отсутствует');
    return this.token;
  }

  setToken(token) {
    // Проверяем, действительно ли токен изменился
    if (this.token === token) {
      console.log('⏭️ TokenService: Токен не изменился, пропускаем обновление');
      return;
    }
    
    console.log('💾 TokenService: Установка нового токена');
    console.log('🔑 TokenService: Токен:', token ? token.substring(0, 20) + '...' : 'null');
    const oldToken = this.token;
    this.token = token;
    
    // Сохраняем в sessionStorage для Telegram Mini Apps
    try {
      if (window.Telegram?.WebApp && typeof Storage !== 'undefined') {
        if (token) {
          sessionStorage.setItem('telegram_auth_token', token);
          console.log('💾 TokenService: Токен сохранен в sessionStorage');
        } else {
          sessionStorage.removeItem('telegram_auth_token');
          console.log('🗑️ TokenService: Токен удален из sessionStorage');
        }
      }
    } catch (error) {
      console.error('❌ TokenService: Ошибка при сохранении токена:', error);
    }
    
    // Уведомляем всех слушателей об изменении токена только если токен действительно изменился
    console.log('📢 TokenService: Уведомление слушателей об изменении токена');
    console.log('🔄 TokenService: Старый токен:', oldToken ? 'существовал' : 'отсутствовал');
    console.log('🔄 TokenService: Новый токен:', token ? 'установлен' : 'удален');
    this.notifyListeners(token);
  }


  subscribe(listener) {
    this.listeners.add(listener);
    // Возвращаем функцию отписки
    return () => {
      this.listeners.delete(listener);
    };
  }

  notifyListeners(token) {
    // Предотвращаем циклические уведомления
    if (this.isNotifying) {
      console.log('⚠️ TokenService: Пропуск уведомления - уже идет процесс уведомления');
      return;
    }
    
    this.isNotifying = true;
    console.log('📡 TokenService: Уведомление', this.listeners.size, 'слушателей');
    
    // Используем setTimeout для асинхронного выполнения уведомлений
    setTimeout(() => {
      this.listeners.forEach(listener => {
        try {
          listener(token);
        } catch (error) {
          console.error('❌ TokenService: Ошибка в слушателе токена:', error);
        }
      });
      this.isNotifying = false;
    }, 0);
  }

  // Полная очистка токена
  clearToken() {
    console.log('🗑️ TokenService: Полная очистка токена');
    this.setToken(null);
  }

  // Проверка валидности токена (простая проверка на наличие)
  isTokenValid() {
    const token = this.getToken();
    const isValid = !!token && token.length > 10; // Минимальная проверка длины
    console.log('✅ TokenService: Проверка валидности токена:', isValid ? 'валидный' : 'невалидный');
    return isValid;
  }
}

const tokenService = new TokenService();

export default tokenService;