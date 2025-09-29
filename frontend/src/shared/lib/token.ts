import { STORAGE_KEYS } from '../config';

export class TokenService {
  private static instance: TokenService;
  private subscribers: Array<(token: string | null) => void> = [];

  static getInstance(): TokenService {
    if (!TokenService.instance) {
      TokenService.instance = new TokenService();
    }
    return TokenService.instance;
  }

  getToken(): string | null {
    try {
      // Проверяем оба возможных ключа для обратной совместимости
      return localStorage.getItem('token') || localStorage.getItem(STORAGE_KEYS.TOKEN);
    } catch (error) {
      console.error('Ошибка при получении токена:', error);
      return null;
    }
  }

  setToken(token: string): void {
    try {
      // Сохраняем под обоими ключами для совместимости
      localStorage.setItem('token', token);
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      this.notifySubscribers(token);
    } catch (error) {
      console.error('Ошибка при сохранении токена:', error);
    }
  }

  removeToken(): void {
    try {
      // Удаляем оба ключа
      localStorage.removeItem('token');
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      this.notifySubscribers(null);
    } catch (error) {
      console.error('Ошибка при удалении токена:', error);
    }
  }

  subscribeToTokenChanges(callback: (token: string | null) => void): () => void {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  private notifySubscribers(token: string | null): void {
    this.subscribers.forEach(callback => callback(token));
  }
}

// Синглтон экземпляра
const tokenService = TokenService.getInstance();

// Экспортируем методы для обратной совместимости
export const getToken = () => tokenService.getToken();
export const setToken = (token: string) => tokenService.setToken(token);
export const removeToken = () => tokenService.removeToken();
export const subscribeToTokenChanges = (callback: (token: string | null) => void) => 
  tokenService.subscribeToTokenChanges(callback);