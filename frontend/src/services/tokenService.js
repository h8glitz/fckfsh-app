/**
 * Сервис для централизованного управления токенами
 * Предотвращает race conditions и обеспечивает синхронизацию
 */

class TokenService {
  constructor() {
    this.token = null;
    this.listeners = new Set();
    this.isInitialized = false;
    
    // Инициализация токена из localStorage
    this.initializeToken();
  }

  initializeToken() {
    if (this.isInitialized) return;
    
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      this.token = storedToken;
      console.log('TokenService: Токен инициализирован из localStorage');
    }
    this.isInitialized = true;
  }

  getToken() {
    return this.token || localStorage.getItem('token');
  }

  setToken(token) {
    console.log('TokenService: Установка нового токена');
    this.token = token;
    
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('debug_token');
    }
    
    // Уведомляем всех слушателей об изменении токена
    this.notifyListeners(token);
  }

  removeToken() {
    console.log('TokenService: Удаление токена');
    this.token = null;
    localStorage.removeItem('token');
    localStorage.removeItem('debug_token');
    
    // Уведомляем всех слушателей
    this.notifyListeners(null);
  }

  subscribe(listener) {
    this.listeners.add(listener);
    // Возвращаем функцию отписки
    return () => {
      this.listeners.delete(listener);
    };
  }

  notifyListeners(token) {
    this.listeners.forEach(listener => {
      try {
        listener(token);
      } catch (error) {
        console.error('Ошибка в слушателе токена:', error);
      }
    });
  }

  // Проверка валидности токена (простая проверка на наличие)
  isTokenValid() {
    const token = this.getToken();
    return !!token;
  }
}

// Создаем единственный экземпляр сервиса
const tokenService = new TokenService();

// Экспортируем методы для использования
export const getToken = () => tokenService.getToken();
export const setToken = (token) => tokenService.setToken(token);
export const removeToken = () => tokenService.removeToken();
export const subscribeToTokenChanges = (listener) => tokenService.subscribe(listener);
export const isTokenValid = () => tokenService.isTokenValid();

export default tokenService;