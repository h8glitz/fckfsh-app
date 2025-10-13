/**
 * useNews Hook
 * Custom hook for fetching news list with filters
 */

import { useState, useEffect, useCallback } from 'react';
import { newsApi } from '../api/newsApi';
import { News, NewsFilters } from './types';

export interface UseNewsReturn {
  news: News[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching and managing news list
 * @param filters - Optional filters for news (category, search, etc.)
 * @returns News list, loading state, error, and refetch function
 */
export const useNews = (filters?: NewsFilters): UseNewsReturn => {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await newsApi.getAll(filters);
      setNews(data);
    } catch (err) {
      console.error('Error fetching news:', err);
      setError(
        err instanceof Error ? err.message : 'Failed to fetch news'
      );
      setNews([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Fetch news on mount and when filters change
  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return {
    news,
    loading,
    error,
    refetch: fetchNews,
  };
};
