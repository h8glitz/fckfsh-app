/**
 * Use Cached Shows Hook
 * 
 * React hook for cached shows/fashion events data with 30-minute TTL.
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateListCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * Show Item Type (example)
 */
interface Show {
  id: number;
  title: string;
  date: string;
  location?: string;
  thumbnail?: string;
}

/**
 * Use Cached Shows Hook
 * 
 * Retrieves shows list from cache or API with 30-minute TTL.
 * 
 * @param page - Page number
 * @returns Shows data, loading state, error
 * 
 * @example
 * ```tsx
 * function ShowsPage() {
 *   const { data: shows, isLoading, error } = useCachedShows(1);
 *   
 *   if (isLoading) return <SkeletonList count={4} />;
 *   if (error) return <div>Error loading shows</div>;
 *   
 *   return shows.map(show => <ShowCard key={show.id} {...show} />);
 * }
 * ```
 */
export function useCachedShows(page: number) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<Show[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const cacheKey = generateListCacheKey('shows', page);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<Show[]>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          // Background refresh handled by CacheManager (30min TTL)
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/shows?page=${page}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const showsData = await response.json();
          
          // Store in cache with 30-minute TTL
          await cacheManager.set(cacheKey, showsData, 'shows');
          
          setData(showsData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedShows] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [page, cacheManager, isReady]);

  return { data, isLoading, error };
}


 * Use Cached Shows Hook
 * 
 * React hook for cached shows/fashion events data with 30-minute TTL.
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateListCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * Show Item Type (example)
 */
interface Show {
  id: number;
  title: string;
  date: string;
  location?: string;
  thumbnail?: string;
}

/**
 * Use Cached Shows Hook
 * 
 * Retrieves shows list from cache or API with 30-minute TTL.
 * 
 * @param page - Page number
 * @returns Shows data, loading state, error
 * 
 * @example
 * ```tsx
 * function ShowsPage() {
 *   const { data: shows, isLoading, error } = useCachedShows(1);
 *   
 *   if (isLoading) return <SkeletonList count={4} />;
 *   if (error) return <div>Error loading shows</div>;
 *   
 *   return shows.map(show => <ShowCard key={show.id} {...show} />);
 * }
 * ```
 */
export function useCachedShows(page: number) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<Show[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const cacheKey = generateListCacheKey('shows', page);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<Show[]>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          // Background refresh handled by CacheManager (30min TTL)
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/shows?page=${page}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const showsData = await response.json();
          
          // Store in cache with 30-minute TTL
          await cacheManager.set(cacheKey, showsData, 'shows');
          
          setData(showsData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedShows] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [page, cacheManager, isReady]);

  return { data, isLoading, error };
}




























