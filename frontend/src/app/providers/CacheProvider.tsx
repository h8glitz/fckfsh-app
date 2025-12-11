/**
 * Cache Provider
 * 
 * React context provider for global cache access.
 * Initializes CacheManager on mount.
 * 
 * @see specs/008-app-state-caching/plan.md - Application Structure
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CacheManager } from '@/shared/lib/cache/CacheManager';

/**
 * Cache Context Type
 */
interface CacheContextType {
  cacheManager: CacheManager;
  isReady: boolean;
}

/**
 * Cache Context
 */
const CacheContext = createContext<CacheContextType | null>(null);

/**
 * Cache Provider Component
 * 
 * Wraps app with cache context and initializes CacheManager.
 * 
 * @param props - Component props
 * @returns Cache provider component
 */
export function CacheProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [cacheManager] = useState(() => CacheManager.getInstance());

  useEffect(() => {
    // Initialize cache manager on mount
    cacheManager
      .initialize()
      .then(() => {
        setIsReady(true);
        console.log('[CacheProvider] Cache initialized');
      })
      .catch(error => {
        console.error('[CacheProvider] Cache initialization failed:', error);
        // Set ready anyway to allow app to function without cache
        setIsReady(true);
      });
  }, [cacheManager]);

  return (
    <CacheContext.Provider value={{ cacheManager, isReady }}>
      {children}
    </CacheContext.Provider>
  );
}

/**
 * Use Cache Hook
 * 
 * Provides access to CacheManager from any component.
 * 
 * @returns Cache context
 * @throws Error if used outside CacheProvider
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { cacheManager, isReady } = useCache();
 *   
 *   if (!isReady) return <div>Loading...</div>;
 *   
 *   // Use cacheManager...
 * }
 * ```
 */
export function useCache(): CacheContextType {
  const context = useContext(CacheContext);
  
  if (!context) {
    throw new Error('useCache must be used within CacheProvider');
  }
  
  return context;
}
