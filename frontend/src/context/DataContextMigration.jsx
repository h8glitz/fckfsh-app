import { createContext, useContext } from 'react';
import { useDataCache } from '@/features/data-cache';

// Сохраняем оригинальный контекст для обратной совместимости
const DataContext = createContext();

// Новый провайдер, который использует новую систему кэширования
export const DataProvider = ({ children }) => {
  const dataCache = useDataCache();
  
  // Адаптируем API для обратной совместимости
  const value = {
    // Функции получения данных
    getFriends: dataCache.getFriends,
    getReferralStats: dataCache.getReferralStats,
    getReferralLink: dataCache.getReferralLink,
    getAllBrands: dataCache.getAllBrands,
    getUserBrands: dataCache.getUserBrands,
    getBrandDetails: dataCache.getBrandDetails,
    getNewsList: dataCache.getNewsList,
    getNewsDetails: dataCache.getNewsDetails,
    getNewsComments: dataCache.getNewsComments,
    getUserBalance: dataCache.getUserBalance,
    
    // Функции для работы с новостями
    toggleNewsLikeAndUpdateCache: dataCache.toggleNewsLikeAndUpdateCache,
    
    // Утилиты кэша
    invalidateCache: dataCache.invalidateCache,
    updateCacheData: dataCache.updateCacheData,
    isCacheValid: dataCache.isCacheValid,
    
    // Состояние загрузки
    isLoading: dataCache.isLoading,
    
    // Получение кэшированных данных без запроса
    getCachedData: dataCache.getCachedData,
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

// Экспортируем контекст для компонентов, которые используют его напрямую
export { DataContext };