/**
 * Use Cached Brands Hook
 * 
 * React hook for cached brands data with 30-minute TTL.
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateListCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * Brand Item Type (example)
 */
interface Brand {
  id: number;
  name: string;
  logo?: string;
  description?: string;
}

/**
 * Use Cached Brands Hook
 * 
 * Retrieves brands list from cache or API with 30-minute TTL.
 * 
 * @param page - Page number
 * @returns Brands data, loading state, error
 * 
 * @example
 * ```tsx
 * function BrandsPage() {
 *   const { data: brands, isLoading, error } = useCachedBrands(1);
 *   
 *   if (isLoading) return <SkeletonList count={6} />;
 *   if (error) return <div>Error loading brands</div>;
 *   
 *   return brands.map(brand => <BrandCard key={brand.id} {...brand} />);
 * }
 * ```
 */
export function useCachedBrands(page: number) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const cacheKey = generateListCacheKey('brands', page);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<Brand[]>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          // Background refresh handled by CacheManager (30min TTL)
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/brands?page=${page}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const brandsData = await response.json();
          
          // Store in cache with 30-minute TTL
          await cacheManager.set(cacheKey, brandsData, 'brands');
          
          setData(brandsData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedBrands] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [page, cacheManager, isReady]);

  return { data, isLoading, error };
}


 * Use Cached Brands Hook
 * 
 * React hook for cached brands data with 30-minute TTL.
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Hooks
 */

import { useState, useEffect } from 'react';
import { useCache } from '@/app/providers/CacheProvider';
import { generateListCacheKey } from '@/shared/lib/cache/utils/cacheKey';

/**
 * Brand Item Type (example)
 */
interface Brand {
  id: number;
  name: string;
  logo?: string;
  description?: string;
}

/**
 * Use Cached Brands Hook
 * 
 * Retrieves brands list from cache or API with 30-minute TTL.
 * 
 * @param page - Page number
 * @returns Brands data, loading state, error
 * 
 * @example
 * ```tsx
 * function BrandsPage() {
 *   const { data: brands, isLoading, error } = useCachedBrands(1);
 *   
 *   if (isLoading) return <SkeletonList count={6} />;
 *   if (error) return <div>Error loading brands</div>;
 *   
 *   return brands.map(brand => <BrandCard key={brand.id} {...brand} />);
 * }
 * ```
 */
export function useCachedBrands(page: number) {
  const { cacheManager, isReady } = useCache();
  const [data, setData] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    const cacheKey = generateListCacheKey('brands', page);

    const loadData = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first
        const cached = await cacheManager.get<Brand[]>(cacheKey);
        
        if (cached) {
          setData(cached.data);
          setIsLoading(false);
          // Background refresh handled by CacheManager (30min TTL)
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/brands?page=${page}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          const brandsData = await response.json();
          
          // Store in cache with 30-minute TTL
          await cacheManager.set(cacheKey, brandsData, 'brands');
          
          setData(brandsData);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCachedBrands] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [page, cacheManager, isReady]);

  return { data, isLoading, error };
}




























