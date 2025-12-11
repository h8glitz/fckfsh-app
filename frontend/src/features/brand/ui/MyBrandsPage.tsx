import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandListCard } from './BrandListCard';
import { brandApi } from '../api/brandApi';
import type { Brand } from '../model/types';

export const MyBrandsPage: React.FC = () => {
  const navigate = useNavigate();
  const [myBrands, setMyBrands] = useState<Brand[]>([]);
  const [subscribedBrands, setSubscribedBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBrands = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('📋 [MyBrandsPage] Загружаем бренды пользователя...');

        // Получаем бренды пользователя (где он участник или владелец)
        try {
          const userBrands = await brandApi.getUserBrands();
          console.log('✅ [MyBrandsPage] Получены бренды пользователя:', userBrands);

          if (userBrands && userBrands.length > 0) {
            setMyBrands(userBrands);
          }
        } catch (err) {
          console.log('⚠️ [MyBrandsPage] У пользователя нет собственных брендов');
        }

        // Пытаемся загрузить бренды-подписки
        // Если эндпоинт не реализован на бэке, просто игнорируем ошибку
        try {
          const subscriptions = await brandApi.getSubscribedBrands();
          console.log('✅ [MyBrandsPage] Получены подписки:', subscriptions);

          if (subscriptions && subscriptions.length > 0) {
            // Фильтруем, чтобы исключить собственные бренды из списка подписок
            const myBrandIds = myBrands.map(b => b.id);
            const filteredSubscriptions = subscriptions.filter(
              b => !myBrandIds.includes(b.id)
            );
            setSubscribedBrands(filteredSubscriptions);
          }
        } catch (err) {
          console.log('⚠️ [MyBrandsPage] API подписок не доступен или у пользователя нет подписок');
        }

      } catch (error) {
        console.error('❌ [MyBrandsPage] Критическая ошибка при загрузке:', error);
        setError('Не удалось загрузить данные');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBrands();
  }, []);

  const handleUnsubscribe = async (brandId: number) => {
    try {
      await brandApi.unsubscribeFromBrand(brandId);
      console.log('✅ Отписка от бренда:', brandId);

      // Обновляем локальное состояние
      setSubscribedBrands(prev => prev.filter(b => b.id !== brandId));
    } catch (error) {
      console.error('❌ Ошибка отписки:', error);
      // Если API не реализован, просто удаляем из локального состояния
      setSubscribedBrands(prev => prev.filter(b => b.id !== brandId));
    }
  };

  return (
    <div className="min-h-screen bg-ui-page-bg pt-[52px] pb-[100px]">
      {/* Header */}
      <div className="w-full h-[63px] flex items-center justify-center px-[30px] relative">
        <h1 className="text-2xl font-gill-bold text-black dark:text-white">
          Мои бренды
        </h1>
        {/* Кнопка создания бренда в хедере - только иконка */}
        <button
          onClick={() => navigate('/create-brand')}
          className="absolute right-[30px] p-2 hover:opacity-80 transition-opacity"
          aria-label="Создать бренд"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-black dark:text-white">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="px-[30px]">
        {isLoading ? (
          <div className="flex justify-center items-center py-xl">
            <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
          </div>
        ) : error ? (
          <div className="text-center py-xl">
            <p className="text-red-500 mb-md">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-xl px-lg py-sm font-bold hover:opacity-90 transition-opacity"
            >
              Попробовать снова
            </button>
          </div>
        ) : (
          <>
            {/* Объединенный список - сначала мои бренды, потом подписки */}
            {myBrands.length === 0 && subscribedBrands.length === 0 ? (
              <div className="text-center py-xl bg-white dark:bg-neutral-900 rounded-2xl">
                <p className="text-neutral-500 mb-md">
                  У вас пока нет брендов
                </p>
                <button
                  onClick={() => navigate('/create-brand')}
                  className="bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-xl px-lg py-sm font-bold hover:opacity-90 transition-opacity"
                >
                  Создать бренд
                </button>
              </div>
            ) : (
              <>
                {/* Мои бренды (всегда первые) */}
                {myBrands.map((brand) => (
                  <BrandListCard
                    key={`my-${brand.id}`}
                    brand={brand}
                    isMyBrand={true}
                    onClick={() => navigate(`/brand/${brand.id}`)}
                  />
                ))}
                
                {/* Подписки */}
                {subscribedBrands.map((brand) => (
                  <BrandListCard
                    key={`sub-${brand.id}`}
                    brand={brand}
                    isSubscribed={true}
                    onUnsubscribe={() => handleUnsubscribe(brand.id)}
                    onClick={() => navigate(`/brand/${brand.id}`)}
                  />
                ))}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};