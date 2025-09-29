import { useState, useCallback, useEffect } from 'react';
import { newsService } from '@/services/api';
import { useAuth } from '@/features/auth';
import { NewsState, NewsItem } from './types';

export const useNews = () => {
  const { user } = useAuth();
  const [state, setState] = useState<NewsState>({
    news: [],
    selectedNews: null,
    isLoading: false,
    error: null,
    hasMore: true,
    page: 1,
    limit: 10,
  });

  // Загрузка новостей
  const loadNews = useCallback(async (page = 1) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const response = await newsService.getNews({
        page,
        limit: state.limit,
      });
      
      if (response && response.news) {
        setState(prev => ({
          ...prev,
          news: page === 1 ? response.news : [...prev.news, ...response.news],
          hasMore: response.news.length === state.limit,
          page,
          isLoading: false,
        }));
      } else {
        setState(prev => ({
          ...prev,
          hasMore: false,
          isLoading: false,
        }));
      }
    } catch (error) {
      console.error('Ошибка загрузки новостей:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось загрузить новости',
      }));
    }
  }, [state.limit]);

  // Загрузка дополнительных новостей
  const loadMore = useCallback(async () => {
    if (!state.hasMore || state.isLoading) return;
    await loadNews(state.page + 1);
  }, [state.hasMore, state.isLoading, state.page, loadNews]);

  // Выбор новости
  const selectNews = useCallback((news: NewsItem) => {
    setState(prev => ({ ...prev, selectedNews: news }));
  }, []);

  // Лайк новости
  const likeNews = useCallback(async (newsId: number) => {
    try {
      await newsService.likeNews(newsId);
      
      setState(prev => ({
        ...prev,
        news: prev.news.map(item =>
          item.id === newsId
            ? { ...item, likes: item.likes + (item.isLiked ? -1 : 1), isLiked: !item.isLiked }
            : item
        ),
      }));
    } catch (error) {
      console.error('Ошибка при лайке новости:', error);
    }
  }, []);

  // Просмотр новости
  const viewNews = useCallback(async (newsId: number) => {
    try {
      await newsService.viewNews(newsId);
      
      setState(prev => ({
        ...prev,
        news: prev.news.map(item =>
          item.id === newsId
            ? { ...item, views: item.views + 1, isViewed: true }
            : item
        ),
      }));
    } catch (error) {
      console.error('Ошибка при просмотре новости:', error);
    }
  }, []);

  // Обновление списка
  const refresh = useCallback(async () => {
    setState(prev => ({ ...prev, page: 1, news: [] }));
    await loadNews(1);
  }, [loadNews]);

  // Загрузка при монтировании
  useEffect(() => {
    loadNews();
  }, []);

  return {
    ...state,
    
    // Actions
    loadNews,
    loadMore,
    selectNews,
    likeNews,
    viewNews,
    refresh,
  };
};