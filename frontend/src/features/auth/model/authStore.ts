import { User, userModel } from '@/entities/user';
import { authApi } from '@/shared/api';
import { getToken, setToken, removeToken, subscribeToTokenChanges } from '@/shared/lib/token';
import { LoginData, AuthState } from './types';

export class AuthStore {
  private static instance: AuthStore;
  private state: AuthState = {
    user: null,
    isAuthenticated: false,
    loading: true,
    error: null,
  };
  private subscribers: Array<(state: AuthState) => void> = [];
  private isAuthenticating = false;
  private isCheckingAuth = false;

  static getInstance(): AuthStore {
    if (!AuthStore.instance) {
      AuthStore.instance = new AuthStore();
    }
    return AuthStore.instance;
  }

  constructor() {
    // Синхронизируем с userModel
    userModel.subscribe((user) => {
      this.setState({
        user,
        isAuthenticated: !!user && !!getToken(),
      });
    });

    // Подписываемся на изменения токена
    subscribeToTokenChanges((token) => {
      console.log('Токен изменился:', token ? 'установлен' : 'удален');
      if (!token) {
        userModel.clearUser();
        this.setState({
          user: null,
          isAuthenticated: false,
        });
      }
    });

    // Слушаем событие удаления токена (для обратной совместимости)
    window.addEventListener('tokenRemoved', this.handleTokenRemoved);

    // Инициализация
    this.initialize();
  }

  private async initialize(): Promise<void> {
    const token = getToken();
    const user = userModel.getUser();

    if (token && !user && !this.isAuthenticating && !this.isCheckingAuth) {
      await this.checkAuthStatus();
    } else {
      this.setState({ loading: false });
    }
  }

  private async checkAuthStatus(): Promise<void> {
    this.isCheckingAuth = true;
    
    try {
      const userData = await authApi.getProfile();
      userModel.setUser(userData);
      this.setState({
        user: userData,
        isAuthenticated: true,
        error: null,
      });
    } catch (error) {
      console.error('Ошибка при получении профиля:', error);
      removeToken();
      userModel.clearUser();
      this.setState({
        user: null,
        isAuthenticated: false,
        error: null,
      });
    } finally {
      this.isCheckingAuth = false;
      this.setState({ loading: false });
    }
  }

  async loginByTelegramId(
    telegramId: number,
    username: string,
    additionalData: Partial<LoginData> = {}
  ): Promise<void> {
    if (this.isAuthenticating) {
      console.log('Авторизация уже в процессе, пропускаем повторный вызов');
      return;
    }

    this.isAuthenticating = true;
    this.setState({ loading: true, error: null });

    try {
      const authData: LoginData = {
        telegramId,
        username,
        firstName: additionalData.firstName || undefined,
        lastName: additionalData.lastName || undefined,
        photoUrl: additionalData.photoUrl || undefined,
        languageCode: additionalData.languageCode || undefined,
        isPremium: additionalData.isPremium || false,
        referralCode: additionalData.referralCode || undefined,
      };

      // Удаляем старые токены перед новой авторизацией
      removeToken();
      userModel.clearUser();

      const data = await authApi.loginByTelegramId(authData);

      if (data && data.token) {
        // Сохраняем токен
        setToken(data.token);
        
        // Сохраняем пользователя
        userModel.setUser(data.user);
        
        this.setState({
          user: data.user,
          isAuthenticated: true,
          error: null,
        });

        console.log('Авторизация успешна, пользователь установлен:', data.user.username);

        // Генерируем событие для обратной совместимости
        window.dispatchEvent(new Event('userAuthenticated'));
      } else {
        throw new Error('Сервер не вернул токен при авторизации');
      }
    } catch (error) {
      console.error('Ошибка авторизации:', error);
      
      removeToken();
      userModel.clearUser();
      
      this.setState({
        user: null,
        isAuthenticated: false,
        error: error instanceof Error ? error.message : 'Ошибка авторизации',
      });
      
      throw error;
    } finally {
      this.isAuthenticating = false;
      this.setState({ loading: false });
    }
  }

  async checkTelegramUser(telegramId: number): Promise<{ exists: boolean }> {
    try {
      return await authApi.checkTelegramUser(telegramId);
    } catch (error) {
      console.error('Ошибка проверки пользователя:', error);
      return { exists: false };
    }
  }

  logout(): void {
    removeToken();
    userModel.clearUser();
    
    this.setState({
      user: null,
      isAuthenticated: false,
      error: null,
    });

    // Очистка данных сессии
    try {
      sessionStorage.removeItem('telegram_user');
    } catch (error) {
      console.error('Ошибка при очистке sessionStorage:', error);
    }

    console.log('Пользователь вышел из системы');
  }

  async updateProfile(profileData: Partial<User>): Promise<User> {
    try {
      const updatedUser = await authApi.updateProfile(profileData);
      userModel.updateUser(updatedUser);
      
      this.setState({
        user: updatedUser,
        error: null,
      });
      
      return updatedUser;
    } catch (error) {
      console.error('Ошибка при обновлении профиля:', error);
      this.setState({
        error: error instanceof Error ? error.message : 'Ошибка обновления профиля',
      });
      throw error;
    }
  }

  updateUser(updatedUserData: Partial<User>): void {
    userModel.updateUser(updatedUserData);
    
    if (this.state.user) {
      this.setState({
        user: { ...this.state.user, ...updatedUserData },
      });
    }
  }

  clearError(): void {
    this.setState({ error: null });
  }

  // Subscription methods
  subscribe(callback: (state: AuthState) => void): () => void {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }

  getState(): AuthState {
    return { ...this.state };
  }

  private setState(updates: Partial<AuthState>): void {
    this.state = { ...this.state, ...updates };
    this.notifySubscribers();
  }

  private notifySubscribers(): void {
    this.subscribers.forEach(callback => callback(this.getState()));
  }

  private handleTokenRemoved = (): void => {
    console.log('Получено событие удаления токена');
    removeToken();
    userModel.clearUser();
    this.setState({
      user: null,
      isAuthenticated: false,
    });
  };
}

// Синглтон экземпляра
export const authStore = AuthStore.getInstance();