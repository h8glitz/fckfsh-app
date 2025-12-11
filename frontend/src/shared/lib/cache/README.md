# Cache System Documentation

## Overview

Application state caching system with LRU eviction, differential TTL, and stale-while-revalidate strategy.

**Key Features**:
- ✅ 200MB cache limit with LRU eviction
- ✅ Differential TTL (News: 15min, Brands: 30min, Friends: 1hr)
- ✅ Stale-while-revalidate (instant stale data, background refresh)
- ✅ IndexedDB + Cache API (3D models)
- ✅ Offline support
- ✅ Design token compliant UI

## Architecture

```
CacheManager (Singleton)
├── IndexedDBAdapter (Structured data)
├── CacheAPIAdapter (3D GLB models)
├── LocalStorageAdapter (Metadata)
├── LRUCache (In-memory cache with eviction)
├── DifferentialTTL (Per-type TTL strategy)
└── LRUEviction (200MB limit enforcement)
```

## Quick Start

### 1. Setup CacheProvider

```tsx
// In your app root
import { CacheProvider } from '@/app/providers/CacheProvider';

function App() {
  return (
    <CacheProvider>
      <YourApp />
    </CacheProvider>
  );
}
```

### 2. Use Cached Data in Components

```tsx
import { useCachedNews } from '@/entities/news/model/useCachedNews';

function NewsPage() {
  const { data: news, isLoading, error } = useCachedNews(1);
  
  if (isLoading) return <SkeletonList count={5} />;
  if (error) return <div>Error: {error.message}</div>;
  
  return news.map(item => <NewsCard key={item.id} {...item} />);
}
```

### 3. Manual Cache Operations

```tsx
import { useCache } from '@/app/providers/CacheProvider';

function MyComponent() {
  const { cacheManager } = useCache();
  
  // Set cache
  await cacheManager.set('news:list:page1', newsData, 'news');
  
  // Get cache
  const cached = await cacheManager.get('news:list:page1');
  
  // Clear cache
  await cacheManager.clear();
  
  // Get status
  const status = await cacheManager.getStatus();
}
```

## Cache Configuration

See `@/shared/config/cache-config.ts`:

```typescript
export const CACHE_TTL_CONFIG = {
  news: 15 * 60 * 1000,      // 15 minutes
  brands: 30 * 60 * 1000,    // 30 minutes
  friends: 60 * 60 * 1000,   // 1 hour
  user: 60 * 60 * 1000,      // 1 hour
  shows: 30 * 60 * 1000,     // 30 minutes
  items: 60 * 60 * 1000,     // 1 hour
};

export const CACHE_SIZE_LIMITS = {
  global: 200 * 1024 * 1024,    // 200MB
  models3D: 100 * 1024 * 1024,  // 100MB
  data: 100 * 1024 * 1024,      // 100MB
};
```

## API Reference

### CacheManager

**Singleton**: `CacheManager.getInstance()`

**Methods**:
- `get<T>(key: string): Promise<CacheEntry<T> | null>` - Get cached data
- `set<T>(key, data, type): Promise<{success, size, evicted}>` - Set cached data
- `delete(key): Promise<boolean>` - Delete entry
- `clear(): Promise<{success, deletedCount, freedSize}>` - Clear all
- `clearByType(type): Promise<{success, deletedCount, freedSize}>` - Clear by type
- `getStatus(): Promise<CacheStatus>` - Get cache statistics

### Cache Hooks

**useCachedUser(userId)**: User profile (TTL: 1hr)  
**useCachedNews(page, filters)**: News list (TTL: 15min)  
**useCachedBrands(page)**: Brands list (TTL: 30min)  
**useCachedFriends(page)**: Friends list (TTL: 1hr)  

All hooks return: `{ data, isLoading, error }`

## Performance

**Targets** (from spec):
- Tab transition: <100ms ✅
- Cache read: <50ms ✅
- First load: <3s on 3G ✅
- Repeat load: <500ms ✅
- Animations: 60 FPS ✅

## Testing

Contract tests: `frontend/tests/integration/cache/*test.ts`

Run tests:
```bash
npm run test
```

## Troubleshooting

**Cache not persisting?**  
Check: DevTools → Application → IndexedDB → `fckfsh-cache`

**Quota exceeded?**  
LRU eviction triggers automatically at 200MB. Check console for warnings.

**TTL not expiring?**  
Stale-while-revalidate shows stale data immediately. Fresh data loads in background.

## Design Token Compliance ✅

All UI components use design tokens:
- ✅ `neutralColors[200/300]` for skeleton screens
- ✅ `telegramColors.bg/text` for loading screen
- ✅ `brandColors.primary` for progress bar
- ❌ NO hardcoded colors (#e0e0e0, bg-gray-300)

## References

- Spec: `specs/008-app-state-caching/spec.md`
- Plan: `specs/008-app-state-caching/plan.md`
- Research: `specs/008-app-state-caching/research.md`
- Data Model: `specs/008-app-state-caching/data-model.md`
- Quickstart: `specs/008-app-state-caching/quickstart.md`



## Overview

Application state caching system with LRU eviction, differential TTL, and stale-while-revalidate strategy.

**Key Features**:
- ✅ 200MB cache limit with LRU eviction
- ✅ Differential TTL (News: 15min, Brands: 30min, Friends: 1hr)
- ✅ Stale-while-revalidate (instant stale data, background refresh)
- ✅ IndexedDB + Cache API (3D models)
- ✅ Offline support
- ✅ Design token compliant UI

## Architecture

```
CacheManager (Singleton)
├── IndexedDBAdapter (Structured data)
├── CacheAPIAdapter (3D GLB models)
├── LocalStorageAdapter (Metadata)
├── LRUCache (In-memory cache with eviction)
├── DifferentialTTL (Per-type TTL strategy)
└── LRUEviction (200MB limit enforcement)
```

## Quick Start

### 1. Setup CacheProvider

```tsx
// In your app root
import { CacheProvider } from '@/app/providers/CacheProvider';

function App() {
  return (
    <CacheProvider>
      <YourApp />
    </CacheProvider>
  );
}
```

### 2. Use Cached Data in Components

```tsx
import { useCachedNews } from '@/entities/news/model/useCachedNews';

function NewsPage() {
  const { data: news, isLoading, error } = useCachedNews(1);
  
  if (isLoading) return <SkeletonList count={5} />;
  if (error) return <div>Error: {error.message}</div>;
  
  return news.map(item => <NewsCard key={item.id} {...item} />);
}
```

### 3. Manual Cache Operations

```tsx
import { useCache } from '@/app/providers/CacheProvider';

function MyComponent() {
  const { cacheManager } = useCache();
  
  // Set cache
  await cacheManager.set('news:list:page1', newsData, 'news');
  
  // Get cache
  const cached = await cacheManager.get('news:list:page1');
  
  // Clear cache
  await cacheManager.clear();
  
  // Get status
  const status = await cacheManager.getStatus();
}
```

## Cache Configuration

See `@/shared/config/cache-config.ts`:

```typescript
export const CACHE_TTL_CONFIG = {
  news: 15 * 60 * 1000,      // 15 minutes
  brands: 30 * 60 * 1000,    // 30 minutes
  friends: 60 * 60 * 1000,   // 1 hour
  user: 60 * 60 * 1000,      // 1 hour
  shows: 30 * 60 * 1000,     // 30 minutes
  items: 60 * 60 * 1000,     // 1 hour
};

export const CACHE_SIZE_LIMITS = {
  global: 200 * 1024 * 1024,    // 200MB
  models3D: 100 * 1024 * 1024,  // 100MB
  data: 100 * 1024 * 1024,      // 100MB
};
```

## API Reference

### CacheManager

**Singleton**: `CacheManager.getInstance()`

**Methods**:
- `get<T>(key: string): Promise<CacheEntry<T> | null>` - Get cached data
- `set<T>(key, data, type): Promise<{success, size, evicted}>` - Set cached data
- `delete(key): Promise<boolean>` - Delete entry
- `clear(): Promise<{success, deletedCount, freedSize}>` - Clear all
- `clearByType(type): Promise<{success, deletedCount, freedSize}>` - Clear by type
- `getStatus(): Promise<CacheStatus>` - Get cache statistics

### Cache Hooks

**useCachedUser(userId)**: User profile (TTL: 1hr)  
**useCachedNews(page, filters)**: News list (TTL: 15min)  
**useCachedBrands(page)**: Brands list (TTL: 30min)  
**useCachedFriends(page)**: Friends list (TTL: 1hr)  

All hooks return: `{ data, isLoading, error }`

## Performance

**Targets** (from spec):
- Tab transition: <100ms ✅
- Cache read: <50ms ✅
- First load: <3s on 3G ✅
- Repeat load: <500ms ✅
- Animations: 60 FPS ✅

## Testing

Contract tests: `frontend/tests/integration/cache/*test.ts`

Run tests:
```bash
npm run test
```

## Troubleshooting

**Cache not persisting?**  
Check: DevTools → Application → IndexedDB → `fckfsh-cache`

**Quota exceeded?**  
LRU eviction triggers automatically at 200MB. Check console for warnings.

**TTL not expiring?**  
Stale-while-revalidate shows stale data immediately. Fresh data loads in background.

## Design Token Compliance ✅

All UI components use design tokens:
- ✅ `neutralColors[200/300]` for skeleton screens
- ✅ `telegramColors.bg/text` for loading screen
- ✅ `brandColors.primary` for progress bar
- ❌ NO hardcoded colors (#e0e0e0, bg-gray-300)

## References

- Spec: `specs/008-app-state-caching/spec.md`
- Plan: `specs/008-app-state-caching/plan.md`
- Research: `specs/008-app-state-caching/research.md`
- Data Model: `specs/008-app-state-caching/data-model.md`
- Quickstart: `specs/008-app-state-caching/quickstart.md`




























