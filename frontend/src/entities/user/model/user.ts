import { User, UserBalance } from './types';
import { STORAGE_KEYS } from '@/shared/config';

export class UserModel {
  private static instance: UserModel;
  private user: User | null = null;
  private subscribers: Array<(user: User | null) => void> = [];

  static getInstance(): UserModel {
    if (!UserModel.instance) {
      UserModel.instance = new UserModel();
    }
    return UserModel.instance;
  }

  constructor() {
    // Загружаем пользователя из localStorage при инициализации
    this.loadFromStorage();
  }

  getUser(): User | null {
    return this.user;
  }

  setUser(user: User | null): void {
    this.user = user;
    this.saveToStorage();
    this.notifySubscribers(user);
  }

  updateUser(updates: Partial<User>): void {
    if (this.user) {
      this.user = { ...this.user, ...updates };
      this.saveToStorage();
      this.notifySubscribers(this.user);
    }
  }

  clearUser(): void {
    this.user = null;
    this.removeFromStorage();
    this.notifySubscribers(null);
  }

  subscribe(callback: (user: User | null) => void): () => void {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  // Утилитарные методы
  isAuthenticated(): boolean {
    return this.user !== null;
  }

  hasRole(role: User['role']): boolean {
    return this.user?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole('admin') || this.hasRole('moderator') || this.hasRole('editor');
  }

  isBanned(): boolean {
    return this.user?.isBanned ?? false;
  }

  getBanInfo(): { reason: string; expiresAt: Date | null } | null {
    if (!this.isBanned() || !this.user) return null;
    
    return {
      reason: this.user.banReason || 'Нарушение правил сообщества',
      expiresAt: this.user.banUntil ? new Date(this.user.banUntil) : null
    };
  }

  getBalance(): UserBalance {
    return {
      coins: this.user?.coins ?? 0,
      donate_coins: this.user?.donate_coins ?? 0,
    };
  }

  getDisplayName(): string {
    if (!this.user) return 'user';
    return this.user.username || this.user.firstName || 'user';
  }

  private loadFromStorage(): void {
    try {
      const userData = localStorage.getItem(STORAGE_KEYS.USER);
      if (userData) {
        this.user = JSON.parse(userData);
      }
    } catch (error) {
      console.error('Ошибка при загрузке данных пользователя из localStorage:', error);
    }
  }

  private saveToStorage(): void {
    try {
      if (this.user) {
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(this.user));
      }
    } catch (error) {
      console.error('Ошибка при сохранении данных пользователя в localStorage:', error);
    }
  }

  private removeFromStorage(): void {
    try {
      localStorage.removeItem(STORAGE_KEYS.USER);
    } catch (error) {
      console.error('Ошибка при удалении данных пользователя из localStorage:', error);
    }
  }

  private notifySubscribers(user: User | null): void {
    this.subscribers.forEach(callback => callback(user));
  }
}

// Синглтон экземпляра
export const userModel = UserModel.getInstance();