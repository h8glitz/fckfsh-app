/**
 * Use Cached User Hook
 * 
 * React hook for cached user data with stale-while-revalidate.
 * TTL: 1 hour (from cache config).
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateProfileCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * User Data Type (example - adjust to match actual User type)
 */
interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

/**
 * Use Cached User Hook
 * 
 * Retrieves user data from cache or API with automatic refresh.
 * 
 * @param userId - User ID
 * @returns User data, loading state, error
 * 
 * @example
 * ```tsx
 * function UserProfile({ userId }: { userId: string }) {
 *   const { data: user, isLoading, error } = useCachedUser(userId);
 *   
 *   if (isLoading) return <SkeletonAvatar />;
 *   if (error) return <div>Error: {error.message}</div>;
 *   
 *   return <div>{user.name}</div>;
 * }
 * ```
 */
export function useCachedUser(userId: string) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady || !userId) {
      return;
    }

    const cacheKey = generateProfileCacheKey(userId);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<User>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          
          // Background refresh if stale (handled by CacheManager)
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/user/${userId}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const userData = await response.json();
          
          // Store in cache
          await cacheManager.set(cacheKey, userData, 'user');
          
          setData(userData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedUser] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [userId, cacheManager, isReady]);

  return { data, isLoading, error };
}


 * Use Cached User Hook
 * 
 * React hook for cached user data with stale-while-revalidate.
 * TTL: 1 hour (from cache config).
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateProfileCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * User Data Type (example - adjust to match actual User type)
 */
interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

/**
 * Use Cached User Hook
 * 
 * Retrieves user data from cache or API with automatic refresh.
 * 
 * @param userId - User ID
 * @returns User data, loading state, error
 * 
 * @example
 * ```tsx
 * function UserProfile({ userId }: { userId: string }) {
 *   const { data: user, isLoading, error } = useCachedUser(userId);
 *   
 *   if (isLoading) return <SkeletonAvatar />;
 *   if (error) return <div>Error: {error.message}</div>;
 *   
 *   return <div>{user.name}</div>;
 * }
 * ```
 */
export function useCachedUser(userId: string) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady || !userId) {
      return;
    }

    const cacheKey = generateProfileCacheKey(userId);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<User>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          
          // Background refresh if stale (handled by CacheManager)
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/user/${userId}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const userData = await response.json();
          
          // Store in cache
          await cacheManager.set(cacheKey, userData, 'user');
          
          setData(userData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedUser] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [userId, cacheManager, isReady]);

  return { data, isLoading, error };
}




























