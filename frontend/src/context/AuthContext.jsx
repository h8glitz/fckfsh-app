import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import tokenService from '../services/tokenService';
import { authService } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  const checkAuth = useCallback(async () => {
    setLoading(true);
    try {
      const token = tokenService.getToken();
      if (token) {
        const profileData = await authService.getProfile();
        setUser(profileData);
        setIsAuthenticated(true);
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Ошибка при проверке аутентификации:', error);
      setUser(null);
      setIsAuthenticated(false);
      tokenService.removeToken();
    } finally {
      setLoading(false);
      setIsInitialized(true);
    }
  }, []);

  useEffect(() => {
    if (!isInitialized) {
      checkAuth();
    }

    const handleTokenChange = () => {
      checkAuth();
    };

    const unsubscribe = tokenService.subscribe(handleTokenChange);

    return () => {
      unsubscribe();
    };
  }, [checkAuth, isInitialized]);

  const loginByTelegramId = async (telegramId) => {
    setLoading(true);
    try {
      const { token, user: userData } = await authService.telegramLogin(telegramId);
      tokenService.setToken(token);
      setUser(userData);
      setIsAuthenticated(true);
      return { user: userData, token };
    } catch (error) {
      console.error('Ошибка входа через Telegram:', error);
      setUser(null);
      setIsAuthenticated(false);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    tokenService.removeToken();
    setUser(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    setUser,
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