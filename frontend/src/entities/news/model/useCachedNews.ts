/**
 * Use Cached News Hook
 * 
 * React hook for cached news data with 15-minute TTL.
 * Highest update frequency among all cached data.
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateListCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * News Item Type (example)
 */
interface NewsItem {
  id: number;
  title: string;
  content: string;
  createdAt: string;
}

/**
 * Use Cached News Hook
 * 
 * Retrieves news list from cache or API with 15-minute TTL.
 * 
 * @param page - Page number
 * @param filters - Optional filters (search, category, etc.)
 * @returns News data, loading state, error
 * 
 * @example
 * ```tsx
 * function NewsPage() {
 *   const { data: news, isLoading, error } = useCachedNews(1, { category: 'fashion' });
 *   
 *   if (isLoading) return <SkeletonList count={5} />;
 *   if (error) return <div>Error loading news</div>;
 *   
 *   return news.map(item => <NewsCard key={item.id} {...item} />);
 * }
 * ```
 */
export function useCachedNews(page: number, filters?: Record<string, unknown>) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const cacheKey = generateListCacheKey('news', page, filters);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<NewsItem[]>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          // Background refresh handled by CacheManager (15min TTL)
        } else {
          // Cache miss - fetch from API
          const queryParams = new URLSearchParams({
            page: page.toString(),
            ...(filters || {}),
          });
          
          const response = await fetch(`/api/news?${queryParams}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const newsData = await response.json();
          
          // Store in cache with 15-minute TTL
          await cacheManager.set(cacheKey, newsData, 'news');
          
          setData(newsData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedNews] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [page, filters, cacheManager, isReady]);

  return { data, isLoading, error };
}


 * Use Cached News Hook
 * 
 * React hook for cached news data with 15-minute TTL.
 * Highest update frequency among all cached data.
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateListCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * News Item Type (example)
 */
interface NewsItem {
  id: number;
  title: string;
  content: string;
  createdAt: string;
}

/**
 * Use Cached News Hook
 * 
 * Retrieves news list from cache or API with 15-minute TTL.
 * 
 * @param page - Page number
 * @param filters - Optional filters (search, category, etc.)
 * @returns News data, loading state, error
 * 
 * @example
 * ```tsx
 * function NewsPage() {
 *   const { data: news, isLoading, error } = useCachedNews(1, { category: 'fashion' });
 *   
 *   if (isLoading) return <SkeletonList count={5} />;
 *   if (error) return <div>Error loading news</div>;
 *   
 *   return news.map(item => <NewsCard key={item.id} {...item} />);
 * }
 * ```
 */
export function useCachedNews(page: number, filters?: Record<string, unknown>) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const cacheKey = generateListCacheKey('news', page, filters);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<NewsItem[]>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          // Background refresh handled by CacheManager (15min TTL)
        } else {
          // Cache miss - fetch from API
          const queryParams = new URLSearchParams({
            page: page.toString(),
            ...(filters || {}),
          });
          
          const response = await fetch(`/api/news?${queryParams}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const newsData = await response.json();
          
          // Store in cache with 15-minute TTL
          await cacheManager.set(cacheKey, newsData, 'news');
          
          setData(newsData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedNews] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [page, filters, cacheManager, isReady]);

  return { data, isLoading, error };
}




























