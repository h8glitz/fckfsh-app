import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { tokenService } from '../api';
import { authService } from '../api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const authCheckInProgress = useRef(false);
  const initialAuthDone = useRef(false);
  const profileRetryCount = useRef(0);

  const checkAuth = useCallback(async () => {
    // Предотвращаем одновременные вызовы checkAuth
    if (authCheckInProgress.current) {
      console.log('⏭️ AuthContext: Проверка авторизации уже выполняется, пропускаем');
      return;
    }
    
    authCheckInProgress.current = true;
    console.log('🔍 AuthContext: Начало проверки авторизации');
    setLoading(true);
    try {
      const token = tokenService.getToken();
      if (token) {
        console.log('🔑 AuthContext: Токен найден, получаем профиль пользователя');
        try {
          const profileData = await authService.getProfile();
          console.log('✅ AuthContext: Профиль получен:', profileData.username, '(ID:', profileData.id, ')');
          setUser(profileData);
          setIsAuthenticated(true);
          profileRetryCount.current = 0; // Сбрасываем счетчик при успешном получении профиля
        } catch (profileError) {
          console.error('❌ AuthContext: Ошибка при получении профиля (попытка', profileRetryCount.current + 1, '):', profileError);
          
          // Даем несколько попыток перед сбросом токена
          if (profileRetryCount.current < 2) {
            profileRetryCount.current += 1;
            console.log('🔄 AuthContext: Повторная попытка получения профиля через 2 секунды');
            setTimeout(() => {
              if (!authCheckInProgress.current) {
                checkAuth();
              }
            }, 2000);
            return; // Не сбрасываем токен сразу
          } else {
            console.log('❌ AuthContext: Превышено количество попыток, сбрасываем токен');
            // Если превышено количество попыток, сбрасываем токен
            tokenService.clearToken();
            setUser(null);
            setIsAuthenticated(false);
            profileRetryCount.current = 0;
          }
        }
      } else {
        console.log('❌ AuthContext: Токен отсутствует');
        console.log('❌ AuthContext: Токен отсутствует, сбрасываем авторизацию');
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('❌ AuthContext: Ошибка при проверке аутентификации:', error);
      // Не сбрасываем авторизацию при общих ошибках
    } finally {
      setLoading(false);
      setIsInitialized(true);
      authCheckInProgress.current = false;
      console.log('✅ AuthContext: Проверка авторизации завершена');
    }
  }, []);

  // Единственный useEffect для инициализации авторизации
  useEffect(() => {
    if (!initialAuthDone.current) {
      initialAuthDone.current = true;
      console.log('🚀 AuthContext: Инициализация авторизации');
      checkAuth();
    }
  }, [checkAuth]);

  const loginByTelegramId = async (telegramId, username, additionalData = {}) => {
    console.log('🚀 AuthContext: Начало авторизации через Telegram ID:', telegramId);
    setLoading(true);

    try {
      const userData = {
        telegramId,
        username,
        ...additionalData
      };
      console.log('📤 AuthContext: Отправка данных для авторизации:', userData);
      const { token, user: userProfile } = await authService.loginByTelegramId(userData);
      console.log('✅ AuthContext: Авторизация успешна, получен токен и профиль:', userProfile.username);
      tokenService.setToken(token);
      setUser(userProfile);
      setIsAuthenticated(true);
      return { user: userProfile, token };
    } catch (error) {
      console.error('❌ AuthContext: Ошибка входа через Telegram:', error);
      // При ошибке авторизации сбрасываем состояние
      setUser(null);
      setIsAuthenticated(false);
      tokenService.clearToken();
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(() => {
    console.log('🚪 AuthContext: Выход из системы');
    tokenService.clearToken();
    setUser(null);
    setIsAuthenticated(false);
    profileRetryCount.current = 0; // Сбрасываем счетчик попыток
  }, []);

  const updateUser = useCallback((updates) => {
    setUser(prev => ({ ...prev, ...updates }));
  }, []);

  const value = {
    user,
    setUser,
    updateUser,
    isAuthenticated,
    loading,
    isInitialized,
    loginByTelegramId,
    logout,
    checkAuth,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook for using the context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    console.warn('useAuth must be used within an AuthProvider');
    return null;
  }
  return context;
};