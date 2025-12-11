import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import {
  DataCacheState,
  CacheKey,
  CacheEntry,
  CacheEntryWithIds,
  CacheOptions,
  FetchFunction,
  FetchFunctionWithId,
} from './types';
import { CACHE_CONFIG, DEFAULT_CACHE_CONFIG } from './config';
import { authApi, brandApi, newsApi } from '@/shared/api';
import { CacheManager } from '@/shared/lib/cache/CacheManager';
import { generateCacheKey } from '@/shared/lib/cache/utils/cacheKey';

interface DataCacheStore extends DataCacheState {
  // Интервалы для фоновых обновлений
  intervals: Map<string, number>;

  // Методы для работы с кэшем
  fetchWithCache: <T>(
    key: CacheKey,
    fetchFn: FetchFunction<T>,
    options?: CacheOptions
  ) => Promise<T>;

  fetchWithCacheById: <T>(
    key: CacheKey,
    id: string,
    fetchFn: FetchFunctionWithId<T>,
    options?: CacheOptions
  ) => Promise<T>;

  invalidateCache: (key: CacheKey, id?: string) => void;
  invalidateAllCaches: () => void;

  updateCache: <T>(key: CacheKey, data: T, id?: string) => void;

  isLoading: (key: CacheKey, id?: string) => boolean;
  getCachedData: <T>(key: CacheKey, id?: string) => T | null;
  isCacheValid: (key: CacheKey, id?: string) => boolean;

  // Управление фоновыми обновлениями
  startBackgroundRefresh: (key: CacheKey) => void;
  stopBackgroundRefresh: (key: CacheKey) => void;
  stopAllBackgroundRefresh: () => void;

  // Сброс состояния
  reset: () => void;
}

const initialState: DataCacheState = {
  friends: { data: null, timestamp: null, loading: false },
  referralStats: { data: null, timestamp: null, loading: false },
  allBrands: { data: null, timestamp: null, loading: false },
  userBrands: { data: null, timestamp: null, loading: false },
  userBalance: { data: null, timestamp: null, loading: false },
  referralLink: { data: null, timestamp: null, loading: false },
  shopItems: { data: null, timestamp: null, loading: false },
  shopStatus: { data: null, timestamp: null, loading: false },
  brandDetails: { data: {}, timestamp: {}, loading: {} },
  news: { data: null, timestamp: null, loading: false },
  newsDetails: { data: {}, timestamp: {}, loading: {} },
};

// Убедимся, что все ключи инициализированы
Object.keys(initialState).forEach((key) => {
  if (!initialState[key as keyof DataCacheState]) {
    console.warn(`Missing initial state for cache key: ${key}`);
  }
});

// Helper: Map CacheKey to CacheManager type
const getCacheType = (key: CacheKey): string => {
  const mapping: Record<CacheKey, string> = {
    friends: 'friends',
    referralStats: 'friends', // Реферальная статистика обновляется вместе с друзьями (2 мин)
    allBrands: 'brands',
    userBrands: 'brands',
    userBalance: 'user', // Баланс обновляется каждые 30 сек
    referralLink: 'user',
    shopItems: 'shop',
    shopStatus: 'shop',
    brandDetails: 'brands',
    news: 'news',
    newsDetails: 'news',
  };
  return mapping[key] || 'user';
};

export const dataCacheStore = create<DataCacheStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialState,
      intervals: new Map(),

      fetchWithCache: async (key, fetchFn, options = {}) => {
        const state = get();
        const cacheEntry = state[key] as CacheEntry;
        const cacheManager = CacheManager.getInstance();
        const cacheType = getCacheType(key);
        const cacheKey = generateCacheKey(cacheType, 'list', key);

        // 1. Проверяем CacheManager (IndexedDB/Cache API)
        if (!options.forceRefresh) {
          try {
            const cached = await cacheManager.get(cacheKey);
            if (cached) {
              // Проверяем TTL expiration
              const now = Date.now();
              const expiresAt = cached.metadata.expiresAt instanceof Date
                ? cached.metadata.expiresAt.getTime()
                : new Date(cached.metadata.expiresAt).getTime();
              const isStale = now >= expiresAt;

              if (!isStale) {
                // console.log(`[CacheManager] Cache HIT for ${key}`);
                // Обновляем Zustand store для реактивности
                set((state) => ({
                  [key]: {
                    data: cached.data,
                    timestamp: cached.metadata.createdAt instanceof Date
                      ? cached.metadata.createdAt.getTime()
                      : new Date(cached.metadata.createdAt).getTime(),
                    loading: false,
                    error: null,
                  },
                }));
                return cached.data;
              } else {
                console.log(`[CacheManager] Cache STALE for ${key}, refreshing in background`);
                // Возвращаем stale data сразу, обновление в фоне
                set((state) => ({
                  [key]: {
                    data: cached.data,
                    timestamp: cached.metadata.createdAt instanceof Date
                      ? cached.metadata.createdAt.getTime()
                      : new Date(cached.metadata.createdAt).getTime(),
                    loading: false,
                    error: null,
                  },
                }));
                // Запускаем фоновое обновление (не ждем)
                get().fetchWithCache(key, fetchFn, { ...options, forceRefresh: true }).catch(console.error);
                return cached.data;
              }
            }
          } catch (error) {
            console.warn(`[CacheManager] Error reading cache for ${key}:`, error);
          }
        }

        // Если уже идет загрузка, ждем её завершения
        if (cacheEntry.loading) {
          return new Promise((resolve, reject) => {
            const unsubscribe = dataCacheStore.subscribe(
              (state) => state[key],
              (entry) => {
                const typedEntry = entry as CacheEntry;
                if (!typedEntry.loading) {
                  unsubscribe();
                  if (typedEntry.error) {
                    reject(typedEntry.error);
                  } else {
                    resolve(typedEntry.data);
                  }
                }
              }
            );
          });
        }

        // Начинаем загрузку
        set((state) => ({
          [key]: { ...state[key], loading: true, error: null },
        }));

        try {
          // 2. Загружаем с сервера
          console.log(`[CacheManager] Fetching ${key} from server`);
          const data = await fetchFn(options.params);

          // 3. Сохраняем в CacheManager
          await cacheManager.set(cacheKey, data, cacheType);
          console.log(`[CacheManager] Saved ${key} to cache`);

          // 4. Обновляем Zustand store
          set((state) => ({
            [key]: {
              data,
              timestamp: Date.now(),
              loading: false,
              error: null,
            },
          }));

          return data;
        } catch (error) {
          console.error(`Ошибка загрузки ${key}:`, error);

          set((state) => ({
            [key]: {
              ...state[key],
              loading: false,
              error: error as Error,
            },
          }));

          // Возвращаем кэшированные данные если есть
          if (cacheEntry.data) {
            console.warn(`Используем устаревшие данные для ${key}`);
            return cacheEntry.data;
          }

          throw error;
        }
      },

      fetchWithCacheById: async (key, id, fetchFn, options = {}) => {
        const state = get();
        const cacheEntry = state[key] as CacheEntryWithIds;
        const cacheManager = CacheManager.getInstance();
        const cacheType = getCacheType(key);
        const cacheKey = generateCacheKey(cacheType, 'item', id);

        // 1. Проверяем CacheManager
        if (!options.forceRefresh) {
          try {
            const cached = await cacheManager.get(cacheKey);
            if (cached && !cached.metadata.isStale) {
              // console.log(`[CacheManager] Cache HIT for ${key}:${id}`);
              set((state) => ({
                [key]: {
                  data: { ...(state[key] as CacheEntryWithIds).data, [id]: cached.data },
                  timestamp: { ...(state[key] as CacheEntryWithIds).timestamp, [id]: cached.metadata.createdAt.getTime() },
                  loading: { ...(state[key] as CacheEntryWithIds).loading, [id]: false },
                  error: { ...(state[key] as CacheEntryWithIds).error, [id]: null },
                },
              }));
              return cached.data;
            } else if (cached && cached.metadata.isStale) {
              console.log(`[CacheManager] Cache STALE for ${key}:${id}`);
              set((state) => ({
                [key]: {
                  data: { ...(state[key] as CacheEntryWithIds).data, [id]: cached.data },
                  timestamp: { ...(state[key] as CacheEntryWithIds).timestamp, [id]: cached.metadata.createdAt.getTime() },
                  loading: { ...(state[key] as CacheEntryWithIds).loading, [id]: false },
                  error: { ...(state[key] as CacheEntryWithIds).error, [id]: null },
                },
              }));
              // Background refresh
              get().fetchWithCacheById(key, id, fetchFn, { ...options, forceRefresh: true }).catch(console.error);
              return cached.data;
            }
          } catch (error) {
            console.warn(`[CacheManager] Error reading cache for ${key}:${id}:`, error);
          }
        }

        // Если уже идет загрузка, ждем её завершения
        if (cacheEntry.loading?.[id]) {
          return new Promise((resolve, reject) => {
            const unsubscribe = dataCacheStore.subscribe(
              (state) => (state[key] as CacheEntryWithIds).loading[id],
              (loading) => {
                if (!loading) {
                  unsubscribe();
                  const entry = get()[key] as CacheEntryWithIds;
                  if (entry.error?.[id]) {
                    reject(entry.error[id]);
                  } else {
                    resolve(entry.data[id]);
                  }
                }
              }
            );
          });
        }

        // Начинаем загрузку
        set((state) => ({
          [key]: {
            ...state[key],
            loading: { ...(state[key] as CacheEntryWithIds).loading, [id]: true },
            error: { ...(state[key] as CacheEntryWithIds).error, [id]: null },
          },
        }));

        try {
          console.log(`[CacheManager] Fetching ${key}:${id} from server`);
          const data = await fetchFn(id, options.params);

          // Сохраняем в CacheManager
          await cacheManager.set(cacheKey, data, cacheType);
          console.log(`[CacheManager] Saved ${key}:${id} to cache`);

          set((state) => ({
            [key]: {
              data: { ...(state[key] as CacheEntryWithIds).data, [id]: data },
              timestamp: { ...(state[key] as CacheEntryWithIds).timestamp, [id]: Date.now() },
              loading: { ...(state[key] as CacheEntryWithIds).loading, [id]: false },
              error: { ...(state[key] as CacheEntryWithIds).error, [id]: null },
            },
          }));

          return data;
        } catch (error) {
          console.error(`Ошибка загрузки ${key} для ID ${id}:`, error);

          set((state) => ({
            [key]: {
              ...state[key],
              loading: { ...(state[key] as CacheEntryWithIds).loading, [id]: false },
              error: { ...(state[key] as CacheEntryWithIds).error, [id]: error as Error },
            },
          }));

          // Возвращаем кэшированные данные если есть
          if (cacheEntry.data?.[id]) {
            console.warn(`Используем устаревшие данные для ${key} ID ${id}`);
            return cacheEntry.data[id];
          }

          throw error;
        }
      },

      invalidateCache: (key, id) => {
        if (id) {
          const entry = get()[key] as CacheEntryWithIds;
          const { [id]: _, ...restData } = entry.data;
          const { [id]: __, ...restTimestamp } = entry.timestamp;
          const { [id]: ___, ...restLoading } = entry.loading;

          set({
            [key]: {
              data: restData,
              timestamp: restTimestamp,
              loading: restLoading,
              error: entry.error,
            },
          });
        } else {
          set({
            [key]: { data: null, timestamp: null, loading: false, error: null },
          });
        }
      },

      invalidateAllCaches: () => {
        get().stopAllBackgroundRefresh();
        set(initialState);
      },

      updateCache: (key, data, id) => {
        if (id) {
          set((state) => ({
            [key]: {
              ...state[key],
              data: { ...(state[key] as CacheEntryWithIds).data, [id]: data },
              timestamp: { ...(state[key] as CacheEntryWithIds).timestamp, [id]: Date.now() },
            },
          }));
        } else {
          set({
            [key]: {
              data,
              timestamp: Date.now(),
              loading: false,
              error: null,
            },
          });
        }
      },

      isLoading: (key, id) => {
        const state = get();
        const entry = state[key];
        if (!entry) return false;

        if (id) {
          return (entry as CacheEntryWithIds).loading?.[id] || false;
        }
        return (entry as CacheEntry).loading || false;
      },

      getCachedData: (key, id) => {
        const state = get();
        const entry = state[key];
        if (!entry) return null;

        if (id) {
          return (entry as CacheEntryWithIds).data?.[id] || null;
        }
        return (entry as CacheEntry).data || null;
      },

      isCacheValid: (key, id) => {
        const state = get();
        const config = CACHE_CONFIG[key] || DEFAULT_CACHE_CONFIG;
        const now = Date.now();

        if (id) {
          const entry = state[key] as CacheEntryWithIds;
          if (!entry.data?.[id] || !entry.timestamp?.[id]) return false;
          return now - entry.timestamp[id] < config.ttl;
        } else {
          const entry = state[key] as CacheEntry;
          if (!entry.data || !entry.timestamp) return false;
          return now - entry.timestamp < config.ttl;
        }
      },

      startBackgroundRefresh: (key) => {
        const config = CACHE_CONFIG[key];
        if (!config?.backgroundRefresh || !config.refreshInterval) return;

        // Останавливаем предыдущий интервал если есть
        get().stopBackgroundRefresh(key);

        const interval = setInterval(() => {
          const fetchFunctions: Record<string, () => Promise<any>> = {
            friends: () => get().fetchWithCache('friends', () => authApi.getFriends()),
            referralStats: () =>
              get().fetchWithCache('referralStats', () => authApi.getReferralStats()),
            userBrands: () => get().fetchWithCache('userBrands', () => brandApi.getUserBrands()),
            userBalance: () =>
              get().fetchWithCache('userBalance', async () => {
                const profile = await authApi.getProfile();
                return {
                  coins: profile.coins,
                  donate_coins: profile.donate_coins,
                };
              }),
          };

          const fetchFn = fetchFunctions[key];
          if (fetchFn) {
            fetchFn().catch((err) => console.warn(`Ошибка фонового обновления ${key}:`, err));
          }
        }, config.refreshInterval);

        get().intervals.set(key, interval);
      },

      stopBackgroundRefresh: (key) => {
        const interval = get().intervals.get(key);
        if (interval) {
          clearInterval(interval);
          get().intervals.delete(key);
        }
      },

      stopAllBackgroundRefresh: () => {
        get().intervals.forEach((interval) => clearInterval(interval));
        get().intervals.clear();
      },

      reset: () => {
        get().stopAllBackgroundRefresh();
        set({ ...initialState, intervals: new Map() });
      },
    })),
    {
      name: 'data-cache',
    }
  )
);

// Подписка на изменения авторизации для управления фоновыми обновлениями
if (typeof window !== 'undefined') {
  import('@/features/auth').then(({ authStore }) => {
    authStore.subscribe(
      (state) => state.isAuthenticated,
      (isAuthenticated: boolean) => {
        if (isAuthenticated) {
          // Запускаем фоновые обновления для важных данных
          dataCacheStore.getState().startBackgroundRefresh('userBalance');
          dataCacheStore.getState().startBackgroundRefresh('friends');
          dataCacheStore.getState().startBackgroundRefresh('referralStats');
          dataCacheStore.getState().startBackgroundRefresh('userBrands');
        } else {
          // Останавливаем все обновления и очищаем кэш
          dataCacheStore.getState().reset();
        }
      }
    );
  });
}
