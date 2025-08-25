import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import authService from '../services/authService';
import brandService from '../services/brandService';
import newsService from '../services/newsService';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { isAuthenticated, user, updateUser } = useAuth();
  
  // Состояние загрузки
  const [loading, setLoading] = useState({
    friends: false,
    brands: false,
    news: false,
    balance: false
  });
  
  // Кеш для данных
  const [cache, setCache] = useState(new Map());
  
  // Утилита для управления состоянием загрузки
  const setLoadingState = useCallback((key, isLoading) => {
    setLoading(prev => ({ ...prev, [key]: isLoading }));
  }, []);
  
  // Функция для проверки состояния загрузки
  const isLoading = useCallback((key) => {
    return loading[key] || false;
  }, [loading]);
  
  // Функции для работы с кешем
  const getCachedData = useCallback((key) => {
    return cache.get(key);
  }, [cache]);
  
  const setCachedData = useCallback((key, data) => {
    setCache(prev => new Map(prev.set(key, data)));
  }, []);
  
  // Функция для получения баланса пользователя
  const getUserBalance = useCallback(async () => {
    if (!isAuthenticated || !user) {
      return null;
    }

    if (loading.balance) {
      return null;
    }

    try {
      setLoadingState('balance', true);
      // Используем данные пользователя из AuthContext вместо повторного запроса профиля
      return {
        coins: user.coins,
        donate_coins: user.donate_coins
      };
    } catch (error) {
      console.error('Ошибка загрузки баланса пользователя:', error);
      return null;
    } finally {
      setLoadingState('balance', false);
    }
  }, [isAuthenticated, user, loading.balance, setLoadingState]);

  // Функция для получения друзей
  const getFriends = useCallback(async (params = {}) => {
    if (loading.friends) return null;
    
    try {
      setLoadingState('friends', true);
      return await authService.getFriends(params);
    } catch (error) {
      console.error('Ошибка загрузки друзей:', error);
      throw error;
    } finally {
      setLoadingState('friends', false);
    }
  }, [loading.friends, setLoadingState]);
  
  // Функция для получения статистики рефералов
  const getReferralStats = useCallback(async () => {
    try {
      return await authService.getReferralStats();
    } catch (error) {
      console.error('Ошибка загрузки статистики рефералов:', error);
      throw error;
    }
  }, []);

  // Функция для получения реферальной ссылки
  const getReferralLink = useCallback(async () => {
    try {
      const response = await authService.generateFriendReferralLink();
      return response.referralLink;
    } catch (error) {
      console.error('Ошибка получения реферальной ссылки:', error);
      throw error;
    }
  }, []);

  // Функции для работы с брендами
  const getAllBrands = useCallback(async () => {
    if (loading.brands) return null;
    
    try {
      setLoadingState('brands', true);
      return await brandService.getAllBrands();
    } catch (error) {
      console.error('Ошибка загрузки брендов:', error);
      throw error;
    } finally {
      setLoadingState('brands', false);
    }
  }, [loading.brands, setLoadingState]);
  
  const getUserBrands = useCallback(async () => {
    try {
      return await brandService.getUserBrands();
    } catch (error) {
      console.error('Ошибка загрузки брендов пользователя:', error);
      throw error;
    }
  }, []);
  
  const getBrandDetails = useCallback(async (brandId) => {
    if (!brandId) {
      throw new Error('Не указан ID бренда');
    }
    
    try {
      const [brandData, brandStats] = await Promise.all([
        brandService.getBrandById(brandId),
        brandService.getBrandStats(brandId).catch(err => {
          console.warn('Ошибка загрузки статистики бренда:', err);
          return {};
        })
      ]);
      
      return {
        ...brandData,
        stats: brandStats
      };
    } catch (error) {
      console.error('Ошибка загрузки деталей бренда:', error);
      throw error;
    }
  }, []);

  // Функции для работы с новостями
  const getNewsList = useCallback(async (limit = 10, offset = 0, brandId = null) => {
    if (loading.news) return null;
    
    try {
      setLoadingState('news', true);
      const response = await newsService.getAllNews(limit, offset, brandId);
      return response.data?.news || response.news || response.data || response;
    } catch (error) {
      console.error('Ошибка при загрузке новостей:', error);
      throw error;
    } finally {
      setLoadingState('news', false);
    }
  }, [loading.news, setLoadingState]);

  const getNewsDetails = useCallback(async (newsId) => {
    if (!newsId) {
      throw new Error('Не указан ID новости');
    }
    
    try {
      const response = await newsService.getNewsById(newsId);
      const newsData = response.data || response;
      
      let liked = false;
      if (isAuthenticated) {
        try {
          const likeResponse = await newsService.checkUserLike(newsId);
          const likeData = likeResponse.data || likeResponse;
          liked = likeData.liked;
        } catch (err) {
          console.warn('Ошибка проверки лайка:', err);
        }
      }
      
      return {
        ...newsData,
        liked
      };
    } catch (error) {
      console.error('Ошибка загрузки новости:', error);
      throw error;
    }
  }, [isAuthenticated]);
  
  const getNewsComments = useCallback(async (newsId) => {
    if (!newsId) {
      throw new Error('Не указан ID новости');
    }
    
    try {
      const response = await newsService.getComments(newsId);
      return response.comments || response;
    } catch (error) {
      console.error('Ошибка загрузки комментариев:', error);
      throw error;
    }
  }, []);

  const toggleNewsLike = useCallback(async (newsId) => {
    try {
      return await newsService.toggleLikeNews(newsId);
    } catch (error) {
      console.error('Ошибка при обновлении лайка:', error);
      throw error;
    }
  }, []);
  
  // Сброс состояния загрузки при выходе из системы
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading({
        friends: false,
        brands: false,
        news: false,
        balance: false
      });
    }
  }, [isAuthenticated]);
  
  const value = {
    getUserBalance,
    getFriends,
    getReferralStats,
    getReferralLink,
    getAllBrands,
    getUserBrands,
    getBrandDetails,
    getNewsList,
    getNewsDetails,
    getNewsComments,
    toggleNewsLike,
    loading,
    isLoading,
    getCachedData,
    setCachedData
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData должен использоваться внутри DataProvider');
  }
  return context;
};