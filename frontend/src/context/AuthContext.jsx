import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { authService } from '../services/api';
import { getToken, setToken as setTokenService, removeToken as removeTokenService, subscribeToTokenChanges } from '../services/tokenService';

// Создание контекста
const AuthContext = createContext();

// Провайдер контекста
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => getToken());
  const [loading, setLoading] = useState(true);
  const [isNewReferral, setIsNewReferral] = useState(false);
  const isAuthenticating = useRef(false);
  const isCheckingAuth = useRef(false);

  // Подписываемся на изменения токена
  useEffect(() => {
    const unsubscribe = subscribeToTokenChanges((newToken) => {
      console.log('Токен изменился:', newToken ? 'установлен' : 'удален');
      setToken(newToken);
      if (!newToken) {
        setUser(null);
      }
    });

    return unsubscribe;
  }, []);

  // Слушаем событие удаления токена (для обратной совместимости)
  useEffect(() => {
    const handleTokenRemoved = () => {
      console.log('Получено событие удаления токена');
      removeTokenService();
      setToken(null);
      setUser(null);
    };

    window.addEventListener('tokenRemoved', handleTokenRemoved);
    return () => window.removeEventListener('tokenRemoved', handleTokenRemoved);
  }, []);

  // При загрузке компонента пытаемся получить данные пользователя если есть токен
  useEffect(() => {
    const checkAuth = async () => {
      if (token && !user && !isAuthenticating.current && !isCheckingAuth.current) {
        isCheckingAuth.current = true;
        try {
          const userData = await authService.getProfile();
          setUser(userData);
        } catch (error) {
          console.error('Ошибка при получении профиля в checkAuth:', error);
          // Не удаляем токен здесь, так как это уже сделано в authFetch
          setToken(null);
          setUser(null);
        } finally {
          isCheckingAuth.current = false;
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, [token, user]);

  // Авторизация через Telegram ID
  const loginByTelegramId = useCallback(async (telegramId, username, additionalData = {}) => {
    if (isAuthenticating.current) {
      console.log('Авторизация уже в процессе, пропускаем повторный вызов');
      return;
    }
    isAuthenticating.current = true;
    setLoading(true);

    try {
      const authData = {
        telegramId,
        username,
        firstName: additionalData.firstName || null,
        lastName: additionalData.lastName || null,
        photoUrl: additionalData.photoUrl || null,
        languageCode: additionalData.languageCode || null,
        isPremium: additionalData.isPremium || false,
        referralCode: additionalData.referralCode || null
      };
      
      // Удаляем токены перед новой авторизацией
      removeTokenService();
      setToken(null);
      setUser(null);
      
      const data = await authService.loginByTelegramId(authData);
      
      if (data && data.token) {
        const receivedToken = data.token;
        
        // Сохраняем токен через tokenService
        setTokenService(receivedToken);
        
        // Обновляем состояние
        setToken(receivedToken);
        setUser(data.user);
        
        // Сохраняем флаг новой реферальной связи
        if (data.isNewReferral) {
          console.log('Обнаружена новая реферальная связь');
          setIsNewReferral(true);
        }
        
        console.log('Авторизация успешна, пользователь установлен:', data.user.username);
        
        // Проверяем, что токен действительно сохранен
        const savedToken = getToken();
        if (!savedToken || savedToken !== receivedToken) {
          console.error('Ошибка при сохранении токена');
        } else {
          console.log('Токен успешно сохранен');
        }
        
        // Генерируем событие для обновления компонентов
        window.dispatchEvent(new Event('userAuthenticated'));
        
        return data;
      } else {
        console.error('Сервер не вернул токен при авторизации');
        throw new Error('Ошибка авторизации: сервер не вернул токен');
      }
    } catch (error) {
      console.error('Ошибка авторизации в loginByTelegramId:', error);
      removeTokenService();
      setToken(null);
      setUser(null);
      throw error;
    } finally {
      isAuthenticating.current = false;
      setLoading(false);
    }
  }, []);

  // Проверка существования пользователя по Telegram ID
  const checkTelegramUser = useCallback(async (telegramId) => {
    try {
      return await authService.checkTelegramUser(telegramId);
    } catch (error) {
      console.error('Ошибка проверки пользователя:', error);
      return { exists: false };
    }
  }, []);

  // Выход из аккаунта
  const logout = useCallback(() => {
    removeTokenService();
    
    setToken(null);
    setUser(null);
    
    sessionStorage.removeItem('telegram_user');
    
    console.log('Пользователь вышел из системы');
  }, []);

  // Обновление профиля пользователя
  const updateProfile = useCallback(async (profileData) => {
    try {
      const updatedUser = await authService.updateProfile(profileData);
      setUser((currentUser) => ({ ...currentUser, ...updatedUser }));
      return updatedUser;
    } catch (error) {
      console.error('Ошибка при обновлении профиля:', error);
      throw error;
    }
  }, []);

  // Локальное обновление данных пользователя без обращения к API
  const updateUserData = useCallback((userData) => {
    setUser(userData);
  }, []);
  
  // Обновление данных пользователя
  const updateUser = useCallback((updatedUserData) => {
    setUser(prevUser => ({
      ...prevUser,
      ...updatedUserData
    }));
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        loginByTelegramId,
        checkTelegramUser,
        logout,
        updateProfile,
        updateUserData,
        updateUser,
        isAuthenticated: !!token && !!user,
        isNewReferral,
        setIsNewReferral
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Хук для использования контекста
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return context;
}; 