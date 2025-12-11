import { useCallback } from 'react';
import { useStore } from 'zustand';
import { dataCacheStore } from './dataCacheStore';
import { CacheKey, CacheOptions } from './types';
import { authApi, brandApi, newsApi } from '@/shared/api';
import { shopService } from '@/services/api';

export function useDataCache() {
  const store = useStore(dataCacheStore);

  // Функции для получения данных
  const getFriends = useCallback(
    (params?: any, forceRefresh = false) => {
      // Если есть параметры поиска или пагинации, не используем кэш
      if (params && Object.keys(params).length > 0) {
        return authApi.getFriends(params);
      }
      return store.fetchWithCache('friends', authApi.getFriends, { forceRefresh });
    },
    [store]
  );

  const getReferralStats = useCallback(
    (forceRefresh = false) => {
      return store.fetchWithCache('referralStats', authApi.getReferralStats, { forceRefresh });
    },
    [store]
  );

  const getReferralLink = useCallback(
    (forceRefresh = false) => {
      const fetchLink = async () => {
        const response = await authApi.generateFriendReferralLink();
        return response.referralLink;
      };
      return store.fetchWithCache('referralLink', fetchLink, { forceRefresh });
    },
    [store]
  );

  const getAllBrands = useCallback(
    (forceRefresh = false) => {
      const fetchBrands = async () => {
        const response = await brandApi.getList();
        return response.brands; // Возвращаем только массив брендов
      };
      return store.fetchWithCache('allBrands', fetchBrands, { forceRefresh });
    },
    [store]
  );

  const getUserBrands = useCallback(
    (forceRefresh = false) => {
      return store.fetchWithCache('userBrands', brandApi.getUserBrands, { forceRefresh });
    },
    [store]
  );

  const getBrandDetails = useCallback(
    (brandId: string, forceRefresh = false) => {
      if (!brandId) {
        console.error('getBrandDetails: не указан ID бренда');
        return Promise.reject('Не указан ID бренда');
      }

      const fetchBrandDetails = async (id: string) => {
        const [brandData, brandStats] = await Promise.all([
          brandApi.getById(parseInt(id)),
          brandApi.getStats(parseInt(id)).catch((err: any) => {
            console.warn('Ошибка загрузки статистики бренда:', err);
            return {};
          }),
        ]);

        return {
          ...brandData,
          stats: brandStats,
        };
      };

      return store.fetchWithCacheById('brandDetails', brandId, fetchBrandDetails, { forceRefresh });
    },
    [store]
  );

  const getUserBalance = useCallback(
    (forceRefresh = false) => {
      const fetchBalance = async () => {
        try {
          const profile = await authApi.getProfile();
          return {
            coins: profile.coins,
            donate_coins: profile.donate_coins,
          };
        } catch (error: any) {
          // Если ошибка авторизации, возвращаем нулевой баланс
          if (error.code === 'AUTH_REQUIRED' || error.status === 401) {
            return {
              coins: 0,
              donate_coins: 0,
            };
          }
          throw error;
        }
      };
      return store.fetchWithCache('userBalance', fetchBalance, { forceRefresh });
    },
    [store]
  );

  // Функции для работы с новостями
  const getNewsList = useCallback(
    async (limit = 10, offset = 0, brandId?: number | null, forceRefresh = false) => {
      try {
        const response = await newsApi.getAllNews(limit, offset, brandId);
        return response.news || response;
      } catch (error) {
        console.error('Ошибка при загрузке новостей:', error);
        throw error;
      }
    },
    []
  );

  const getNewsDetails = useCallback(
    async (newsId: string, forceRefresh = false) => {
      if (!newsId) {
        console.error('getNewsDetails: не указан ID новости');
        return Promise.reject('Не указан ID новости');
      }

      const fetchNewsDetails = async (id: string) => {
        const newsData = await newsApi.getNewsById(parseInt(id));

        // Проверяем лайк пользователя
        let liked = false;
        try {
          const likeData = await newsApi.checkUserLike(parseInt(id));
          liked = likeData.liked;
        } catch (err) {
          console.warn('Ошибка проверки лайка:', err);
        }

        return {
          ...newsData,
          liked,
        };
      };

      return store.fetchWithCacheById('newsDetails', newsId, fetchNewsDetails, { forceRefresh });
    },
    [store]
  );

  const getNewsComments = useCallback(async (newsId: number, forceRefresh = false) => {
    if (!newsId) {
      console.error('getNewsComments: не указан ID новости');
      return Promise.reject('Не указан ID новости');
    }

    try {
      const response = await newsApi.getComments(newsId);
      return response.comments || response;
    } catch (error) {
      console.error('Ошибка загрузки комментариев:', error);
      throw error;
    }
  }, []);

  const toggleNewsLikeAndUpdateCache = useCallback(
    async (newsId: number) => {
      try {
        const response = await newsApi.toggleLikeNews(newsId);
        // Инвалидируем кэш для этой новости
        store.invalidateCache('newsDetails', newsId.toString());
        return response;
      } catch (error) {
        console.error('Ошибка при обновлении лайка:', error);
        throw error;
      }
    },
    [store]
  );

  // Функции для работы с магазином
  const getShopItems = useCallback(
    (forceRefresh = false) => {
      return store.fetchWithCache('shopItems', () => shopService.getShopItems(), { forceRefresh });
    },
    [store]
  );

  const getShopStatus = useCallback(
    (forceRefresh = false) => {
      return store.fetchWithCache('shopStatus', () => shopService.getShopStatus(), { forceRefresh });
    },
    [store]
  );

  return {
    // Функции получения данных
    getFriends,
    getReferralStats,
    getReferralLink,
    getAllBrands,
    getUserBrands,
    getBrandDetails,
    getNewsList,
    getNewsDetails,
    getNewsComments,
    getUserBalance,
    getShopItems,
    getShopStatus,

    // Функции для работы с новостями
    toggleNewsLikeAndUpdateCache,

    // Утилиты кэша
    invalidateCache: store.invalidateCache,
    updateCacheData: store.updateCache,
    isCacheValid: store.isCacheValid,

    // Состояние загрузки
    isLoading: store.isLoading,

    // Получение кэшированных данных без запроса
    getCachedData: store.getCachedData,
  };
}
