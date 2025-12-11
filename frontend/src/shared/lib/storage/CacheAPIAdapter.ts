/**
 * Cache API Adapter
 * 
 * Adapter for storing 3D GLB models using browser Cache API.
 * Optimized for large binary assets.
 * 
 * @see specs/008-app-state-caching/data-model.md - Cache API Schema
 */

import { CACHE_API_NAME } from '@/shared/config/cache-config';

/**
 * Cache API Adapter Class
 * 
 * Wraps Cache API operations for 3D model storage.
 */
export class CacheAPIAdapter {
  private cacheName = CACHE_API_NAME;

  /**
   * Put GLB Model
   * 
   * Stores a 3D GLB model blob in Cache API.
   * 
   * @param itemId - Item ID
   * @param blob - GLB model blob
   */
  async putGLB(itemId: string, blob: Blob): Promise<void> {
    try {
      const cache = await caches.open(this.cacheName);
      const key = `glb:${itemId}`;
      
      const response = new Response(blob, {
        headers: {
          'Content-Type': 'model/gltf-binary',
          'Content-Length': blob.size.toString(),
        },
      });
      
      await cache.put(key, response);
    } catch (error) {
      console.error(`[CacheAPIAdapter] Failed to put GLB "${itemId}":`, error);
      throw error;
    }
  }

  /**
   * Get GLB Model
   * 
   * Retrieves a 3D GLB model blob from Cache API.
   * 
   * @param itemId - Item ID
   * @returns GLB blob or null if not found
   */
  async getGLB(itemId: string): Promise<Blob | null> {
    try {
      const cache = await caches.open(this.cacheName);
      const key = `glb:${itemId}`;
      
      const response = await cache.match(key);
      
      if (!response) {
        return null;
      }
      
      return await response.blob();
    } catch (error) {
      console.error(`[CacheAPIAdapter] Failed to get GLB "${itemId}":`, error);
      throw error;
    }
  }

  /**
   * Delete GLB Model
   * 
   * Removes a 3D GLB model from Cache API.
   * 
   * @param itemId - Item ID to delete
   * @returns True if deleted, false if not found
   */
  async deleteGLB(itemId: string): Promise<boolean> {
    try {
      const cache = await caches.open(this.cacheName);
      const key = `glb:${itemId}`;
      
      return await cache.delete(key);
    } catch (error) {
      console.error(`[CacheAPIAdapter] Failed to delete GLB "${itemId}":`, error);
      throw error;
    }
  }

  /**
   * Clear All GLB Models
   * 
   * Removes all 3D models from cache.
   * 
   * @returns Number of models deleted
   */
  async clearAll(): Promise<number> {
    try {
      const cache = await caches.open(this.cacheName);
      const keys = await cache.keys();
      
      await Promise.all(keys.map(request => cache.delete(request)));
      
      return keys.length;
    } catch (error) {
      console.error('[CacheAPIAdapter] Failed to clear all GLB models:', error);
      throw error;
    }
  }

  /**
   * Get All GLB Keys
   * 
   * Returns list of all cached GLB model keys.
   * 
   * @returns Array of item IDs
   */
  async getAllKeys(): Promise<string[]> {
    try {
      const cache = await caches.open(this.cacheName);
      const requests = await cache.keys();
      
      // Extract item IDs from keys (strip "glb:" prefix)
      const itemIds = requests.map(request => {
        const url = new URL(request.url);
        const key = url.pathname.split('/').pop() || '';
        return key.replace('glb:', '');
      });
      
      return itemIds;
    } catch (error) {
      console.error('[CacheAPIAdapter] Failed to get all keys:', error);
      throw error;
    }
  }

  /**
   * Get Total Cache Size
   * 
   * Calculates total size of all cached GLB models.
   * 
   * @returns Total size in bytes
   */
  async getTotalSize(): Promise<number> {
    try {
      const cache = await caches.open(this.cacheName);
      const requests = await cache.keys();
      
      let totalSize = 0;
      
      for (const request of requests) {
        const response = await cache.match(request);
        if (response) {
          const blob = await response.blob();
          totalSize += blob.size;
        }
      }
      
      return totalSize;
    } catch (error) {
      console.error('[CacheAPIAdapter] Failed to calculate total size:', error);
      throw error;
    }
  }
}


























