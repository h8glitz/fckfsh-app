/**
 * Cache Store (Zustand)
 * 
 * Global state for cache metadata and statistics.
 * 
 * @see specs/008-app-state-caching/plan.md - Cache Store
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Sync Operation
 * 
 * Represents a queued operation for offline sync.
 */
interface SyncOperation {
  id: string;
  operation: 'like' | 'comment' | 'profile_update' | 'avatar_change';
  payload: Record<string, unknown>;
  createdAt: Date;
  retryCount: number;
  status: 'pending' | 'syncing' | 'failed' | 'completed';
}

/**
 * Cache Store State
 */
interface CacheStoreState {
  // Cache statistics
  totalSize: number;
  entryCount: number;
  hitRate: number;
  
  // Network status
  isOnline: boolean;
  lastSync: Date | null;
  
  // Sync queue
  syncQueue: SyncOperation[];
  
  // Actions
  updateStats: (stats: { totalSize: number; entryCount: number; hitRate: number }) => void;
  setOnlineStatus: (isOnline: boolean) => void;
  addToSyncQueue: (operation: Omit<SyncOperation, 'id' | 'createdAt' | 'retryCount' | 'status'>) => void;
  clearSyncQueue: () => void;
  setLastSync: (date: Date) => void;
}

/**
 * Use Cache Store
 * 
 * Zustand store for cache metadata.
 */
export const useCacheStore = create<CacheStoreState>()(
  persist(
    (set) => ({
      // Initial state
      totalSize: 0,
      entryCount: 0,
      hitRate: 0,
      isOnline: navigator.onLine,
      lastSync: null,
      syncQueue: [],

      // Update cache statistics
      updateStats: (stats) => set({ 
        totalSize: stats.totalSize,
        entryCount: stats.entryCount,
        hitRate: stats.hitRate,
      }),

      // Update online status
      setOnlineStatus: (isOnline) => set({ isOnline }),

      // Add operation to sync queue
      addToSyncQueue: (operation) => set((state) => ({
        syncQueue: [
          ...state.syncQueue,
          {
            ...operation,
            id: `${Date.now()}-${Math.random()}`,
            createdAt: new Date(),
            retryCount: 0,
            status: 'pending' as const,
          },
        ],
      })),

      // Clear sync queue
      clearSyncQueue: () => set({ syncQueue: [] }),

      // Update last sync time
      setLastSync: (date) => set({ lastSync: date }),
    }),
    {
      name: 'fckfsh-cache-storage',
      partialize: (state) => ({
        // Persist only metadata, not cache data
        lastSync: state.lastSync,
        syncQueue: state.syncQueue,
      }),
    }
  )
);

/**
 * Use Online Status Hook
 * 
 * Subscribes to online/offline events and updates store.
 * 
 * @example
 * ```tsx
 * function App() {
 *   useOnlineStatus();
 *   const isOnline = useCacheStore(state => state.isOnline);
 *   
 *   return <div>{isOnline ? 'Online' : 'Offline'}</div>;
 * }
 * ```
 */
export function useOnlineStatus() {
  const setOnlineStatus = useCacheStore(state => state.setOnlineStatus);

  React.useEffect(() => {
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial status
    setOnlineStatus(navigator.onLine);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnlineStatus]);
}


























