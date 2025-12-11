import { useState, useCallback, useEffect } from 'react';
import { showsApi } from '../api/showsApi';
import type { Show } from './types';

export interface UseShowsReturn {
  shows: Show[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Hook for fetching and managing shows list
 * Filters shows by user level automatically
 */
export const useShows = (): UseShowsReturn => {
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShows = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await showsApi.getAll();
      console.log('📸 [Shows] Loaded shows data:', data);
      if (data.length > 0) {
        console.log('📸 [Shows] First show backgroundImage:', data[0].backgroundImage);
        console.log('📸 [Shows] First show brandIcon:', data[0].brandIcon);
      }
      setShows(data);
    } catch (err: any) {
      console.error('Error loading shows:', err);
      setError(err.message || 'Failed to load shows');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShows();
  }, [loadShows]);

  return {
    shows,
    loading,
    error,
    refetch: loadShows,
  };
};
