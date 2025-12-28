import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandListCard } from './BrandListCard';
import { brandApi } from '../api/brandApi';
import { brandNewsApi, type BrandNews } from '@/shared/api/brandNews';
import type { Brand } from '../model/types';

// Функция для относительного времени
const getRelativeTime = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMinutes < 1) return 'только что';
  if (diffMinutes < 60) return `${diffMinutes} мин. назад`;
  if (diffHours < 24) return `${diffHours} ч. назад`;
  if (diffDays < 7) return `${diffDays} дн. назад`;
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};

export const BrandListPage: React.FC = () => {
  const navigate = useNavigate();
  const [allBrands, setAllBrands] = useState<Brand[]>([]);
  const [subscribedBrandIds, setSubscribedBrandIds] = useState<Set<number>>(new Set());
  const [myBrandIds, setMyBrandIds] = useState<Set<number>>(new Set());
  const [latestNews, setLatestNews] = useState<BrandNews | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Загружаем бренды - все запросы параллельно + кэширование
  useEffect(() => {
    const loadBrands = async () => {
      try {
        setIsLoading(true);

        // Проверяем кэш (5 минут)
        const CACHE_TTL = 5 * 60 * 1000;
        const cachedData = sessionStorage.getItem('brandListCache');
        const cacheTimestamp = sessionStorage.getItem('brandListCacheTime');
        
        if (cachedData && cacheTimestamp) {
          const cacheAge = Date.now() - parseInt(cacheTimestamp, 10);
          if (cacheAge < CACHE_TTL) {
            const cached = JSON.parse(cachedData);
            console.log('📦 [BrandListPage] Загружено из кэша');
            setAllBrands(cached.brands || []);
            setSubscribedBrandIds(new Set(cached.subscribedIds || []));
            setMyBrandIds(new Set(cached.myBrandIds || []));
            setLatestNews(cached.latestNews || null);
            setIsLoading(false);
            return;
          }
        }

        // Запускаем ВСЕ запросы параллельно
        const [brands, subscriptions, userBrands, news] = await Promise.all([
          brandApi.getAll().catch(() => []),
          brandApi.getSubscribedBrands().catch(() => []),
          brandApi.getUserBrands().catch(() => []),
          brandNewsApi.getLatestNews().catch(() => null),
        ]);

        console.log('📦 [BrandListPage] Загружены бренды:', brands?.length || 0);

        // Обрабатываем результаты
        if (brands && brands.length > 0) {
          setAllBrands(brands);
        }

        const subscribedIds = subscriptions?.length > 0 
          ? subscriptions.map((b: Brand) => b.id) 
          : [];
        
        const memberBrandIds = userBrands?.length > 0 
          ? userBrands.map((b: Brand) => b.id) 
          : [];

        // Участники бренда автоматически считаются подписанными
        const allSubscribedIds = [...new Set([...subscribedIds, ...memberBrandIds])];
        
        setSubscribedBrandIds(new Set(allSubscribedIds));
        setMyBrandIds(new Set(memberBrandIds));

        if (news) {
          setLatestNews(news);
          console.log('📰 [BrandListPage] Последняя новость загружена:', news.title);
        }

        // Сохраняем в кэш
        sessionStorage.setItem('brandListCache', JSON.stringify({
          brands,
          subscribedIds: allSubscribedIds,
          myBrandIds: memberBrandIds,
          latestNews: news,
        }));
        sessionStorage.setItem('brandListCacheTime', Date.now().toString());

      } catch (error) {
        console.error('❌ [BrandListPage] Ошибка загрузки брендов:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadBrands();
  }, []);

  // Популярные бренды - сортировка по количеству подписчиков (максимум 2)
  const popularBrands = [...allBrands]
    .sort((a, b) => (b.subscribersCount ?? b.membersCount ?? 0) - (a.subscribersCount ?? a.membersCount ?? 0))
    .slice(0, 2);

  // Новые бренды - сортировка по дате создания (максимум 2)
  const newBrands = [...allBrands]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 2);

  console.log('📊 [BrandListPage] Все бренды:', allBrands.length);
  console.log('🔥 [BrandListPage] Популярные:', popularBrands.map(b => `${b.name} (${b.membersCount})`));
  console.log('✨ [BrandListPage] Новые:', newBrands.map(b => `${b.name} (${new Date(b.createdAt).toLocaleDateString()})`));

  // Инвалидация кэша при изменении подписок
  const invalidateCache = () => {
    sessionStorage.removeItem('brandListCache');
    sessionStorage.removeItem('brandListCacheTime');
  };

  const handleSubscribe = async (brandId: number) => {
    try {
      await brandApi.subscribeToBrand(brandId);
      console.log('Подписка на бренд:', brandId);

      // Обновляем локальное состояние и инвалидируем кэш
      setSubscribedBrandIds(prev => new Set([...prev, brandId]));
      invalidateCache();
    } catch (error) {
      console.error('Ошибка подписки:', error);
      // Если API не реализован, обновляем локально
      setSubscribedBrandIds(prev => new Set([...prev, brandId]));
    }
  };

  const handleUnsubscribe = async (brandId: number) => {
    try {
      await brandApi.unsubscribeFromBrand(brandId);
      console.log('Отписка от бренда:', brandId);

      // Обновляем локальное состояние и инвалидируем кэш
      setSubscribedBrandIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(brandId);
        return newSet;
      });
      invalidateCache();
    } catch (error) {
      console.error('Ошибка отписки:', error);
      // Если API не реализован, обновляем локально
      setSubscribedBrandIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(brandId);
        return newSet;
      });
    }
  };

  return (
    <div className="min-h-screen bg-ui-page-bg dark:bg-transparent pt-[52px] pb-[100px]">
      {/* Header */}
      <div className="w-full h-[63px] flex items-center justify-center px-[30px] relative">
        <h1 className="text-2xl font-gill-bold text-black dark:text-[var(--color-brand-section-title)]">
          Бренды
        </h1>
        <button
          onClick={() => navigate('/brands/search')}
          className="absolute right-[35px] hover:opacity-70 transition-opacity"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="mt-[40px] text-black dark:text-[var(--color-brand-icon)]">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </button>
      </div>

      {/* Loading */}
      {isLoading ? (
        <div className="flex justify-center items-center py-xl">
          <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
        </div>
      ) : (
        <div className="px-[20px]">
          {/* Последние новости */}
          <div className="mb-lg">
            <div className="flex items-center gap-sm mb-md">
              <img 
                src="/icons/lightning.svg" 
                alt="Lightning" 
                width="14" 
                height="27" 
                className="w-[14px] h-[27px]"
              />
              <h2 className="text-xl font-gill-bold text-black dark:text-[var(--color-brand-section-title)]">
                Последние новости
              </h2>
            </div>

            {/* Пост - показываем только если есть новость */}
            {latestNews && latestNews.brand && (
              <div
                className="bg-white dark:bg-[#000000] rounded-[40px] p-md mb-md cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => navigate(`/brand/${latestNews.brandId}`)}
              >
                <div className="flex items-center gap-sm mb-sx">
                  <img
                    src={latestNews.brand.logoUrl || latestNews.brand.logo || "/icons/avatar.svg"}
                    alt={latestNews.brand.name}
                    className="w-[40px] h-[40px] rounded-full object-cover border-2 border-black dark:border-[var(--color-brand-avatar-border)]"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/icons/avatar.svg";
                    }}
                  />
                  <div className="flex-1 flex items-center justify-between">
                    <div className="flex items-center gap-sm">
                      <h3 className="font-bold text-black dark:text-white">{latestNews.brand.name}</h3>
                      <p className="text-xs font-gill-light text-black dark:text-[var(--color-brand-news-date)]">
                        {latestNews.createdAt ? getRelativeTime(latestNews.createdAt) : ''}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/brand/${latestNews.brandId}`);
                      }}
                      className="px-2 rounded-xl text-xs font-gill-bold flex items-center justify-center bg-[#4E4E4E] text-white dark:bg-[var(--color-brand-subscribe-button-bg)] dark:text-[var(--color-brand-subscribe-button-text)]"
                      style={{
                        height: '29px',
                      }}
                    >
                      Перейти
                    </button>
                  </div>
                </div>
                  <h4 className="text-lg font-gill-semibold text-[#484848] dark:text-[#B7B7B7]">{latestNews.title}</h4>
                  <p className="text-sm line-clamp-2 font-gill-light text-black dark:text-[#DDDDDD]">
                    {latestNews.content}
                  </p>
                {latestNews.imageUrl && (
                  <img
                    src={latestNews.imageUrl.startsWith('http')
                      ? latestNews.imageUrl
                      : `${latestNews.imageUrl.startsWith('/') ? '' : '/'}${latestNews.imageUrl}`
                    }
                    alt={latestNews.title}
                    className="mt-sm rounded-lg w-full h-[150px] object-cover"
                  />
                )}
              </div>
            )}

            {/* Если нет новостей, но есть бренды - показываем заглушку */}
            {!latestNews && allBrands.length > 0 && (
              <div className="bg-white dark:bg-[#000000] rounded-2xl p-md mb-md text-center">
                <p className="text-sm text-neutral-500">
                  Пока нет новостей от брендов
                </p>
              </div>
            )}
          </div>

          {/* Популярные бренды */}
          <div className="mb-lg">
            <div className="flex items-center gap-sm mb-md">
              <img 
                src="/icons/popular.svg" 
                alt="Popular" 
                width="21" 
                height="28" 
                className="w-[21px] h-[28px] -mt-[3px]"
              />
              <h2 className="text-xl font-gill-bold text-black dark:text-[var(--color-brand-section-title)]">
                Популярные бренды
              </h2>
            </div>

            {popularBrands.length > 0 ? (
              popularBrands.map((brand) => (
                <BrandListCard
                  key={brand.id}
                  brand={brand}
                  isSubscribed={subscribedBrandIds.has(brand.id)}
                  isMyBrand={myBrandIds.has(brand.id)}
                  onSubscribe={handleSubscribe}
                  onUnsubscribe={handleUnsubscribe}
                  onClick={() => navigate(`/brand/${brand.id}`)}
                />
              ))
            ) : (
              <p className="text-neutral-500 text-center py-md">Нет популярных брендов</p>
            )}
          </div>

          {/* Новые бренды */}
          <div className="mb-lg">
            <div className="flex items-center gap-sm mb-md">
              <img 
                src="/icons/new.svg" 
                alt="New" 
                width="21" 
                height="9" 
                className="w-[21px] h-[9px]"
              />
              <h2 className="text-xl font-gill-bold text-black dark:text-[var(--color-brand-section-title)]">
                Новые бренды
              </h2>
            </div>

            {newBrands.length > 0 ? (
              newBrands.map((brand) => (
                <BrandListCard
                  key={brand.id}
                  brand={brand}
                  isSubscribed={subscribedBrandIds.has(brand.id)}
                  isMyBrand={myBrandIds.has(brand.id)}
                  onSubscribe={handleSubscribe}
                  onUnsubscribe={handleUnsubscribe}
                  onClick={() => navigate(`/brand/${brand.id}`)}
                />
              ))
            ) : (
              <p className="text-neutral-500 text-center py-md">Нет новых брендов</p>
            )}
          </div>

          {/* Кнопки действий */}
          <div className="flex flex-col gap-sm px-[15px] mb-lg">
            <button
              onClick={() => navigate('/my-brands')}
              className="w-full rounded-2xl px-lg py-md flex items-center justify-center gap-sm font-bold hover:opacity-90 transition-opacity border-2 bg-white dark:bg-[var(--color-brand-my-brands-button-bg)] text-[#464646] dark:text-white border-[#464646] dark:border-[var(--color-brand-my-brands-button-border)]"
            >
              <img
                src="/icons/home.svg"
                alt="Home"
                width="27"
                height="21" 
                className="w-[27px] h-[21px]"
              />
              Мои бренды
            </button>
          </div>
        </div>
      )}
    </div>
  );
};