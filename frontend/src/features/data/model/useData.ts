import { createContext, useContext, useState, useCallback } from 'react';
import type { DataContextValue, CachedDataKey, CachedData, UserBalance } from './types';
// @ts-ignore - временно игнорируем ошибку до полной типизации API
import { userService } from '@/services/api';

const DataContext = createContext<DataContextValue | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData должен использоваться внутри DataProvider');
  }
  return context;
};

// Хук для создания data store
export const useDataStore = (): DataContextValue => {
  const [cache, setCache] = useState<Record<CachedDataKey, CachedData | null>>({
    userBalance: null,
    userItems: null,
    brands: null,
    news: null,
    friends: null,
    shows: null,
  });
  
  const [loadingStates, setLoadingStates] = useState<Record<CachedDataKey, boolean>>({
    userBalance: false,
    userItems: false,
    brands: false,
    news: false,
    friends: false,
    shows: false,
  });
  
  const [errors, setErrors] = useState<Record<CachedDataKey, Error | null>>({
    userBalance: null,
    userItems: null,
    brands: null,
    news: null,
    friends: null,
    shows: null,
  });

  // Cache management
  const getCachedData = useCallback(<T = any>(key: CachedDataKey): T | null => {
    const cached = cache[key];
    if (!cached) return null;
    
    // Проверяем, не истек ли срок кеша
    if (Date.now() > cached.timestamp + cached.expiresIn) {
      setCache(prev => ({ ...prev, [key]: null }));
      return null;
    }
    
    return cached.data as T;
  }, [cache]);

  const setCachedData = useCallback(<T = any>(
    key: CachedDataKey, 
    data: T, 
    expiresIn: number = 5 * 60 * 1000 // 5 минут по умолчанию
  ) => {
    setCache(prev => ({
      ...prev,
      [key]: {
        data,
        timestamp: Date.now(),
        expiresIn,
      },
    }));
  }, []);

  const clearCache = useCallback((key?: CachedDataKey) => {
    if (key) {
      setCache(prev => ({ ...prev, [key]: null }));
    } else {
      setCache({
        userBalance: null,
        userItems: null,
        brands: null,
        news: null,
        friends: null,
        shows: null,
      });
    }
  }, []);

  // Loading states
  const isLoading = useCallback((key: CachedDataKey): boolean => {
    return loadingStates[key] || false;
  }, [loadingStates]);

  const setLoading = useCallback((key: CachedDataKey, loading: boolean) => {
    setLoadingStates(prev => ({ ...prev, [key]: loading }));
  }, []);

  // Error states
  const getError = useCallback((key: CachedDataKey): Error | null => {
    return errors[key];
  }, [errors]);

  const setError = useCallback((key: CachedDataKey, error: Error | null) => {
    setErrors(prev => ({ ...prev, [key]: error }));
  }, []);

  // Specific data fetchers
  const getUserBalance = useCallback(async (forceRefresh: boolean = false): Promise<UserBalance | null> => {
    try {
      // Проверяем кеш, если не требуется принудительное обновление
      if (!forceRefresh) {
        const cached = getCachedData<UserBalance>('userBalance');
        if (cached) return cached;
      }

      setLoading('userBalance', true);
      setError('userBalance', null);

      const response = await userService.getUserProfile();
      const balance: UserBalance = {
        coins: response.coins || 0,
        donate_coins: response.donate_coins || 0,
      };

      setCachedData('userBalance', balance);
      return balance;
    } catch (error) {
      setError('userBalance', error as Error);
      return null;
    } finally {
      setLoading('userBalance', false);
    }
  }, [getCachedData, setCachedData, setLoading, setError]);

  const refreshAllData = useCallback(async () => {
    // Обновляем все данные
    await Promise.all([
      getUserBalance(true),
      // Здесь можно добавить другие методы обновления данных
    ]);
  }, [getUserBalance]);

  return {
    getCachedData,
    setCachedData,
    clearCache,
    isLoading,
    setLoading,
    getError,
    setError,
    getUserBalance,
    refreshAllData,
  };
};

export { DataContext };