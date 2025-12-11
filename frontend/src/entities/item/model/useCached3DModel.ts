/**
 * Use Cached 3D Model Hook
 * 
 * React hook for cached 3D GLB models with 1-hour TTL.
 * Uses Cache API for binary asset storage.
 * 
 * @see specs/008-app-state-caching/plan.md - 3D Model Caching
 */

import { useState, useEffect } from 'react';
import { CacheAPIAdapter } from '@/shared/lib/storage/CacheAPIAdapter';

/**
 * Use Cached 3D Model Hook
 * 
 * Retrieves 3D GLB model from Cache API or API.
 * 
 * @param itemId - Item ID
 * @returns GLB model URL (object URL), loading state, error
 * 
 * @example
 * ```tsx
 * function AvatarViewer({ itemId }: { itemId: string }) {
 *   const { modelUrl, isLoading, error } = useCached3DModel(itemId);
 *   
 *   if (isLoading) return <SkeletonAvatar size="lg" />;
 *   if (error) return <div>Error loading model</div>;
 *   
 *   return <BabylonScene modelUrl={modelUrl} />;
 * }
 * ```
 */
export function useCached3DModel(itemId: string) {
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!itemId) {
      return;
    }

    const cacheAdapter = new CacheAPIAdapter();

    const loadModel = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first (Cache API for binary GLB files)
        let blob = await cacheAdapter.getGLB(itemId);
        
        if (blob) {
          // Create object URL from cached blob
          const url = URL.createObjectURL(blob);
          setModelUrl(url);
          setIsLoading(false);
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/items/${itemId}/model.glb`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          blob = await response.blob();
          
          // Store in Cache API
          await cacheAdapter.putGLB(itemId, blob);
          
          // Create object URL
          const url = URL.createObjectURL(blob);
          setModelUrl(url);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCached3DModel] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadModel();

    // Cleanup: Revoke object URL on unmount
    return () => {
      if (modelUrl) {
        URL.revokeObjectURL(modelUrl);
      }
    };
  }, [itemId]);

  return { modelUrl, isLoading, error };
}


 * Use Cached 3D Model Hook
 * 
 * React hook for cached 3D GLB models with 1-hour TTL.
 * Uses Cache API for binary asset storage.
 * 
 * @see specs/008-app-state-caching/plan.md - 3D Model Caching
 */

import { useState, useEffect } from 'react';
import { CacheAPIAdapter } from '@/shared/lib/storage/CacheAPIAdapter';

/**
 * Use Cached 3D Model Hook
 * 
 * Retrieves 3D GLB model from Cache API or API.
 * 
 * @param itemId - Item ID
 * @returns GLB model URL (object URL), loading state, error
 * 
 * @example
 * ```tsx
 * function AvatarViewer({ itemId }: { itemId: string }) {
 *   const { modelUrl, isLoading, error } = useCached3DModel(itemId);
 *   
 *   if (isLoading) return <SkeletonAvatar size="lg" />;
 *   if (error) return <div>Error loading model</div>;
 *   
 *   return <BabylonScene modelUrl={modelUrl} />;
 * }
 * ```
 */
export function useCached3DModel(itemId: string) {
  const [modelUrl, setModelUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!itemId) {
      return;
    }

    const cacheAdapter = new CacheAPIAdapter();

    const loadModel = async () => {
      try {
        setIsLoading(true);
        
        // Try cache first (Cache API for binary GLB files)
        let blob = await cacheAdapter.getGLB(itemId);
        
        if (blob) {
          // Create object URL from cached blob
          const url = URL.createObjectURL(blob);
          setModelUrl(url);
          setIsLoading(false);
        } else {
          // Cache miss - fetch from API
          const response = await fetch(`/api/items/${itemId}/model.glb`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          blob = await response.blob();
          
          // Store in Cache API
          await cacheAdapter.putGLB(itemId, blob);
          
          // Create object URL
          const url = URL.createObjectURL(blob);
          setModelUrl(url);
        }
        
        setError(null);
      } catch (err) {
        console.error('[useCached3DModel] Error:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    };

    loadModel();

    // Cleanup: Revoke object URL on unmount
    return () => {
      if (modelUrl) {
        URL.revokeObjectURL(modelUrl);
      }
    };
  }, [itemId]);

  return { modelUrl, isLoading, error };
}




























