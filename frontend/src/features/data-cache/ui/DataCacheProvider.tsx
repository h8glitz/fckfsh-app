import { useEffect } from 'react';
import { dataCacheStore } from '../model/dataCacheStore';
import { useAuth } from '@/features/auth';

interface DataCacheProviderProps {
  children: React.ReactNode;
}

export function DataCacheProvider({ children }: DataCacheProviderProps) {
  const { isAuthenticated, user } = useAuth();
  
  // Предзагрузка данных при авторизации
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('Предзагрузка данных пользователя...');
      
      const store = dataCacheStore.getState();
      
      // Предзагружаем баланс пользователя
      store.fetchWithCache('userBalance', async () => {
        const { authApi } = await import('@/shared/api');
        const profile = await authApi.getProfile();
        return {
          coins: profile.coins,
          donate_coins: profile.donate_coins
        };
      }).catch(err => 
        console.warn('Ошибка предзагрузки баланса пользователя:', err)
      );
      
      // Предзагружаем друзей
      store.fetchWithCache('friends', async () => {
        const { authApi } = await import('@/shared/api');
        return authApi.getFriends();
      }).catch(err => 
        console.warn('Ошибка предзагрузки друзей:', err)
      );
      
      // Предзагружаем статистику рефералов
      store.fetchWithCache('referralStats', async () => {
        const { authApi } = await import('@/shared/api');
        return authApi.getReferralStats();
      }).catch(err => 
        console.warn('Ошибка предзагрузки статистики рефералов:', err)
      );
      
      // Предзагружаем бренды пользователя
      store.fetchWithCache('userBrands', async () => {
        const { brandApi } = await import('@/shared/api');
        return brandApi.getUserBrands();
      }).catch(err => 
        console.warn('Ошибка предзагрузки брендов пользователя:', err)
      );
    }
  }, [isAuthenticated, user]);
  
  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      dataCacheStore.getState().stopAllBackgroundRefresh();
    };
  }, []);
  
  return <>{children}</>;
}