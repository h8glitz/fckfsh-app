import { useEffect, useRef } from 'react';
import { dataCacheStore } from '../model/dataCacheStore';
import { useAuth } from '@/features/auth';
import { requestDeduplicator } from '@/utils/requestDeduplication';

interface DataCacheProviderProps {
  children: React.ReactNode;
}

export function DataCacheProvider({ children }: DataCacheProviderProps) {
  const { isAuthenticated, user } = useAuth();
  const hasLoadedRef = useRef(false);

  // Предзагрузка данных при авторизации
  useEffect(() => {
    // Защита от повторных вызовов
    if (!isAuthenticated || !user || hasLoadedRef.current) {
      return;
    }

    hasLoadedRef.current = true;
    console.log('✨ Предзагрузка данных пользователя...');

    const store = dataCacheStore.getState();

    // Предзагружаем баланс пользователя
    requestDeduplicator
      .deduplicate('preload-userBalance', async () => {
        return store.fetchWithCache('userBalance', async () => {
          const { authApi } = await import('@/shared/api');
          const profile = await authApi.getProfile();
          return {
            coins: profile.coins,
            donate_coins: profile.donate_coins,
          };
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки баланса пользователя:', err));

    // Предзагружаем друзей
    requestDeduplicator
      .deduplicate('preload-friends', async () => {
        return store.fetchWithCache('friends', async () => {
          const { authApi } = await import('@/shared/api');
          return authApi.getFriends();
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки друзей:', err));

    // Предзагружаем статистику рефералов
    requestDeduplicator
      .deduplicate('preload-referralStats', async () => {
        return store.fetchWithCache('referralStats', async () => {
          const { authApi } = await import('@/shared/api');
          return authApi.getReferralStats();
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки статистики рефералов:', err));

    // Предзагружаем бренды пользователя
    requestDeduplicator
      .deduplicate('preload-userBrands', async () => {
        return store.fetchWithCache('userBrands', async () => {
          const { brandApi } = await import('@/shared/api');
          return brandApi.getUserBrands();
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки брендов пользователя:', err));

    // Предзагружаем реферальную ссылку
    requestDeduplicator
      .deduplicate('preload-referralLink', async () => {
        return store.fetchWithCache('referralLink', async () => {
          const { authApi } = await import('@/shared/api');
          const response = await authApi.generateFriendReferralLink();
          return response.referralLink;
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки реферальной ссылки:', err));

    // Предзагружаем все бренды (для страницы выбора бренда)
    requestDeduplicator
      .deduplicate('preload-allBrands', async () => {
        return store.fetchWithCache('allBrands', async () => {
          const { brandApi } = await import('@/shared/api');
          const response = await brandApi.getList();
          return response.brands;
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки всех брендов:', err));

    // Предзагружаем товары магазина
    requestDeduplicator
      .deduplicate('preload-shopItems', async () => {
        return store.fetchWithCache('shopItems', async () => {
          const { shopService } = await import('@/services/api');
          return shopService.getShopItems();
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки товаров магазина:', err));

    // Предзагружаем статус магазина (таймер обновления)
    requestDeduplicator
      .deduplicate('preload-shopStatus', async () => {
        return store.fetchWithCache('shopStatus', async () => {
          const { shopService } = await import('@/services/api');
          return shopService.getShopStatus();
        });
      })
      .catch((err) => console.warn('Ошибка предзагрузки статуса магазина:', err));

    // Cleanup при размонтировании
    return () => {
      hasLoadedRef.current = false;
    };
  }, [isAuthenticated, user]);

  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      dataCacheStore.getState().stopAllBackgroundRefresh();
    };
  }, []);

  return <>{children}</>;
}
