import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNews } from '../model/useNews';
import { NewsList } from './NewsList';
import { useAuth } from '@/features/auth';
import { useDataCache as useData } from '@/features/data-cache';
import { newsApi } from '../api/newsApi';

export const NewsPage: React.FC = () => {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewedNews, setViewedNews] = useState(new Set<number>());
  const { isAuthenticated } = useAuth();
  const { getNewsList, isLoading, toggleNewsLikeAndUpdateCache } = useData();
  const observerRef = useRef<IntersectionObserver | null>(null);

  // Функция для увеличения просмотров
  const incrementNewsViews = useCallback(
    async (newsId: number, newsItem?: any) => {
      if (viewedNews.has(newsId)) return;

      try {
        let response;
        
        if (newsItem?.source === 'brand') {
          // Для новостей брендов используем brand-news API
          const { brandNewsApi } = await import('@/features/brand/api/brandNewsApi');
          response = await brandNewsApi.incrementViews(newsId);
        } else {
          // Для обычных новостей
          response = await newsApi.incrementViews(newsId);
        }
        
        setViewedNews((prev) => new Set([...prev, newsId]));

        if (response?.views) {
          setNews((prevNews) =>
            prevNews.map((item) => (item.id === newsId ? { ...item, views: response.views } : item))
          );
        }
      } catch (err) {
        console.error('Ошибка при увеличении просмотров:', err);
      }
    },
    [viewedNews]
  );

  // Intersection Observer для отслеживания видимости новостей
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const newsId = parseInt(entry.target.getAttribute('data-news-id') || '0');
            if (newsId && !viewedNews.has(newsId)) {
              // Find the news item to check if it's a brand news
              const newsItem = news.find(item => item.id === newsId);
              incrementNewsViews(newsId, newsItem);
            }
          }
        });
      },
      {
        threshold: 0.5,
        rootMargin: '0px',
      }
    );

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [incrementNewsViews, viewedNews, news]);

  // Наблюдение за элементами новостей после рендера
  useEffect(() => {
    if (!observerRef.current) return;

    const newsElements = document.querySelectorAll('[data-news-id]');
    newsElements.forEach((element) => {
      observerRef.current!.observe(element);
    });

    return () => {
      if (observerRef.current) {
        newsElements.forEach((element) => {
          observerRef.current!.unobserve(element);
        });
      }
    };
  }, [news]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const response = await getNewsList(10, 0, null, true);
        setNews(response || []);
        setError(null);
      } catch (err) {
        console.error('Ошибка при загрузке новостей:', err);
        setError('Не удалось загрузить новости. Пожалуйста, попробуйте позже.');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [isAuthenticated, getNewsList]);

  // Функция принудительного обновления новостей
  const handleRefresh = async () => {
    if (isRefreshing) return;

    try {
      setIsRefreshing(true);
      const response = await getNewsList(10, 0, null, true);
      setNews(response || []);
      setError(null);
    } catch (err) {
      console.error('Ошибка при обновлении новостей:', err);
      setError('Не удалось обновить новости. Пожалуйста, попробуйте позже.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLikeToggle = async (newsId: number, index: number) => {
    if (!isAuthenticated) {
      return;
    }

    try {
      // Оптимистичное обновление UI
      const updatedNews = [...news];
      const targetNews = { ...updatedNews[index] };

      targetNews.liked = !targetNews.liked;
      targetNews.likes = targetNews.liked ? targetNews.likes + 1 : targetNews.likes - 1;
      updatedNews[index] = targetNews;
      setNews(updatedNews);

      // Запрос к серверу - разные API для разных типов новостей
      if (targetNews.source === 'brand') {
        // Для новостей брендов используем brand-news API
        const { brandNewsApi } = await import('@/features/brand/api/brandNewsApi');
        await brandNewsApi.toggleLike(newsId);
      } else {
        // Для обычных новостей используем стандартный API
        await toggleNewsLikeAndUpdateCache(newsId);
      }
    } catch (err) {
      console.error('Ошибка при обновлении лайка:', err);
      // Обновляем весь список для синхронизации с сервером
      handleRefresh();
    }
  };

  if (loading && !news.length) {
    return (
      <div className="flex flex-col items-center min-h-screen bg-ui-page-bg overflow-hidden">
        {/* Шапка */}
        <div className="w-full flex justify-center mb-4 pt-[70px] sticky top-0 z-10 bg-ui-page-bg p-4">
          <img src="/icons/logo_news.svg" alt="Logo" className="h-[3.3rem]" />
        </div>

        {/* Скелетон загрузки в скроллируемом контейнере */}
        <div className="flex-grow w-full overflow-y-auto overscroll-contain h-[calc(100vh-140px)] px-[20px] pb-20">
          <NewsList news={[]} loading={true} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-ui-page-bg p-4">
        <p className="text-lg text-semantic-error">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen bg-ui-page-bg overflow-hidden">
      {/* Шапка */}
      <div className="w-full flex justify-center mb-4 pt-[70px] sticky top-0 z-10 bg-ui-page-bg p-4">
        <img src="/icons/logo_news.svg" alt="Logo" className="h-[3.3rem]" />
      </div>

      {/* Контейнер для скроллинга */}
      <div className="flex-grow w-full overflow-y-auto overscroll-contain h-[calc(100vh-140px)] px-[20px] pb-20">
        {/* Индикатор обновления для последующих загрузок */}
        {isLoading('newsList') && news.length > 0 && !isRefreshing && (
          <div className="w-full max-w-md mb-4 bg-action-hover text-action-primary px-4 py-2 rounded-lg text-center mx-auto">
            Обновление новостей...
          </div>
        )}

        {/* Список новостей */}
        <NewsList news={news} loading={false} onLike={handleLikeToggle} />
      </div>
    </div>
  );
};
