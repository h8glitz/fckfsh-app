import { useState, useEffect } from 'react';
import { authStore } from './authStore';
import { AuthState, AuthContextValue, LoginData } from './types';
import { User } from '@/entities/user';
import { getToken, subscribeToTokenChanges } from '@/shared/lib/token';

export function useAuth(): AuthContextValue {
  const [state, setState] = useState<AuthState>(authStore.getState());
  const [token, setToken] = useState<string | null>(getToken());

  useEffect(() => {
    // Подписываемся на изменения состояния
    const unsubscribe = authStore.subscribe(setState);
    
    // Подписываемся на изменения токена
    const unsubscribeToken = subscribeToTokenChanges(setToken);
    
    // Инициализируем состояние
    setState(authStore.getState());
    setToken(getToken());

    return () => {
      unsubscribe();
      unsubscribeToken();
    };
  }, []);

  const loginByTelegramId = async (
    telegramId: number,
    username: string,
    additionalData: Partial<LoginData> = {}
  ): Promise<void> => {
    return authStore.loginByTelegramId(telegramId, username, additionalData);
  };

  const checkTelegramUser = async (telegramId: number): Promise<{ exists: boolean }> => {
    return authStore.checkTelegramUser(telegramId);
  };

  const logout = (): void => {
    authStore.logout();
  };

  const updateProfile = async (profileData: Partial<User>): Promise<User> => {
    return authStore.updateProfile(profileData);
  };

  const updateUser = (updatedUserData: Partial<User>): void => {
    authStore.updateUser(updatedUserData);
  };

  const updateUserData = (userData: User): void => {
    authStore.updateUser(userData);
  };

  const clearError = (): void => {
    authStore.clearError();
  };

  return {
    ...state,
    token,
    loginByTelegramId,
    checkTelegramUser,
    logout,
    updateProfile,
    updateUser,
    updateUserData,
    clearError,
  };
}

// Для обратной совместимости - экспортируем старое имя
export { useAuth as useAuthContext };