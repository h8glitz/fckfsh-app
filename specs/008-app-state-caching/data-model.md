# Data Model: Application State Caching

**Feature**: 008-app-state-caching  
**Created**: 2025-10-27  
**Status**: Complete

## Overview

This document defines the data entities, relationships, and validation rules for the application caching system. All entities are client-side only (stored in IndexedDB/Cache API/LocalStorage).

---

## Entity Definitions

### 1. CacheEntry<T>

**Purpose**: Generic wrapper for all cached data with metadata

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `key` | `string` | Yes | Unique cache key (e.g., "news:list:page1") | Non-empty, matches pattern: `{type}:{subtype}:{id}` |
| `data` | `T` | Yes | Cached data (typed generic) | Valid JSON-serializable object |
| `metadata` | `CacheMetadata` | Yes | Entry metadata (timestamps, TTL, size) | Valid CacheMetadata object |
| `size` | `number` | Yes | Entry size in bytes | Positive integer, >0 |

**TypeScript Definition**:
```typescript
interface CacheEntry<T> {
  key: string;
  data: T;
  metadata: CacheMetadata;
  size: number;
}
```

**Example**:
```typescript
const newsEntry: CacheEntry<NewsItem[]> = {
  key: 'news:list:page1',
  data: [
    { id: 1, title: 'Fashion Week 2025', content: '...', createdAt: '2025-10-27T10:00:00Z' },
    { id: 2, title: 'New Brand Launch', content: '...', createdAt: '2025-10-27T09:30:00Z' },
  ],
  metadata: {
    createdAt: new Date('2025-10-27T10:05:00Z'),
    lastAccessedAt: new Date('2025-10-27T10:05:00Z'),
    expiresAt: new Date('2025-10-27T10:20:00Z'), // 15 min TTL for news
    version: '1.0.0',
    etag: 'W/"abc123"',
  },
  size: 2048, // 2KB
};
```

**Storage Location**: IndexedDB (table: `cache_entries`)

**Indexes**:
- Primary: `key` (unique)
- Secondary: `metadata.expiresAt` (for TTL queries)
- Secondary: `metadata.lastAccessedAt` (for LRU sorting)

---

### 2. CacheMetadata

**Purpose**: Metadata for cache entry lifecycle management

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `createdAt` | `Date` | Yes | Entry creation timestamp | Valid date, ≤ now |
| `lastAccessedAt` | `Date` | Yes | Last access timestamp (for LRU) | Valid date, ≥ createdAt, ≤ now |
| `expiresAt` | `Date` | Yes | TTL expiration timestamp | Valid date, > createdAt |
| `version` | `string` | Yes | Cache schema version (for migrations) | Semver format: `x.y.z` |
| `etag` | `string` | No | Optional server ETag for validation | String or undefined |

**TypeScript Definition**:
```typescript
interface CacheMetadata {
  createdAt: Date;
  lastAccessedAt: Date;
  expiresAt: Date;
  version: string;
  etag?: string;
}
```

**Example**:
```typescript
const metadata: CacheMetadata = {
  createdAt: new Date('2025-10-27T10:00:00Z'),
  lastAccessedAt: new Date('2025-10-27T10:05:00Z'), // Accessed 5 min later
  expiresAt: new Date('2025-10-27T10:30:00Z'),      // 30 min TTL (brands)
  version: '1.0.0',
  etag: 'W/"xyz789"', // From server response header
};
```

**Validation Rules**:
- `createdAt ≤ lastAccessedAt ≤ now`
- `expiresAt > createdAt`
- `version` matches regex: `/^\d+\.\d+\.\d+$/`

**State Transitions**:
```
Created (createdAt set)
  ↓
Fresh (now < expiresAt)
  ↓
Stale (now ≥ expiresAt, but still accessible)
  ↓
Expired (TTL exceeded, queued for background refresh)
  ↓
Evicted (removed by LRU when cache > 200MB)
```

---

### 3. CacheConfig

**Purpose**: Configuration for cache behavior per data type

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `key` | `string` | Yes | Data type identifier | One of: `news`, `brands`, `friends`, `user`, `shows`, `items` |
| `ttl` | `number` | Yes | Time-to-live in milliseconds | Positive integer, >0, ≤86400000 (24h max) |
| `maxSize` | `number` | Yes | Max cache size for this type (bytes) | Positive integer, >0, ≤200MB |
| `storage` | `StorageType` | Yes | Storage backend | One of: `indexeddb`, `cache-api`, `localstorage` |

**TypeScript Definition**:
```typescript
type StorageType = 'indexeddb' | 'cache-api' | 'localstorage';

interface CacheConfig {
  key: string;
  ttl: number;
  maxSize: number;
  storage: StorageType;
}
```

**Configuration Values** (from /clarify session):
```typescript
export const CACHE_CONFIGS: Record<string, CacheConfig> = {
  news: {
    key: 'news',
    ttl: 15 * 60 * 1000,        // 15 minutes
    maxSize: 20 * 1024 * 1024,  // 20 MB
    storage: 'indexeddb',
  },
  brands: {
    key: 'brands',
    ttl: 30 * 60 * 1000,        // 30 minutes
    maxSize: 20 * 1024 * 1024,  // 20 MB
    storage: 'indexeddb',
  },
  friends: {
    key: 'friends',
    ttl: 60 * 60 * 1000,        // 1 hour
    maxSize: 20 * 1024 * 1024,  // 20 MB
    storage: 'indexeddb',
  },
  user: {
    key: 'user',
    ttl: 60 * 60 * 1000,        // 1 hour
    maxSize: 5 * 1024 * 1024,   // 5 MB
    storage: 'indexeddb',
  },
  shows: {
    key: 'shows',
    ttl: 30 * 60 * 1000,        // 30 minutes
    maxSize: 15 * 1024 * 1024,  // 15 MB
    storage: 'indexeddb',
  },
  items: {
    key: 'items',
    ttl: 60 * 60 * 1000,        // 1 hour (3D models rarely change)
    maxSize: 100 * 1024 * 1024, // 100 MB (GLB models)
    storage: 'cache-api',       // Cache API for binary assets
  },
};
```

**Storage Location**: LocalStorage (key: `cache:config`, JSON serialized)

**Validation Rules**:
- `ttl` must be >0 and ≤24 hours
- `maxSize` must be >0 and ≤200MB (global limit)
- Sum of all `maxSize` ≤200MB (enforced across all types)

---

### 4. NavigationState

**Purpose**: Track tab navigation state for instant switching

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `currentTab` | `string` | Yes | Active tab identifier | One of: `home`, `brands`, `news`, `friends`, `menu` |
| `history` | `string[]` | Yes | Navigation history stack (last 10 tabs) | Array of valid tab names, max length 10 |
| `scrollPositions` | `Map<string, number>` | Yes | Saved scroll positions per tab (px) | Map of tab → scroll position (≥0) |
| `filters` | `Map<string, any>` | Yes | Saved filters per tab (search, sort, etc.) | Map of tab → filter object |

**TypeScript Definition**:
```typescript
type TabName = 'home' | 'brands' | 'news' | 'friends' | 'menu';

interface NavigationState {
  currentTab: TabName;
  history: TabName[];
  scrollPositions: Map<TabName, number>;
  filters: Map<TabName, Record<string, any>>;
}
```

**Example**:
```typescript
const navState: NavigationState = {
  currentTab: 'news',
  history: ['home', 'brands', 'news'], // User path: home → brands → news
  scrollPositions: new Map([
    ['home', 0],
    ['brands', 450],   // Scrolled 450px down
    ['news', 120],     // Scrolled 120px down
    ['friends', 0],
  ]),
  filters: new Map([
    ['news', { search: 'fashion', sortBy: 'date', category: 'all' }],
    ['brands', { sortBy: 'popularity', filterBy: 'verified' }],
  ]),
};
```

**Storage Location**: Zustand store (in-memory) + IndexedDB persistence (key: `navigation:state`)

**Validation Rules**:
- `currentTab` must be valid tab name
- `history.length` ≤10 (keep last 10 only)
- `scrollPositions` values must be ≥0
- `filters` values must be JSON-serializable

**State Transitions**:
```
Idle (no navigation)
  ↓
Navigating (user clicks tab)
  ↓ (save current state: scroll position, filters)
  ↓
Loading (check cache for new tab data)
  ↓ (restore saved state: scroll position, filters)
  ↓
Loaded (tab rendered with cached/fresh data)
  ↓
Cached (tab state saved for future navigation)
```

---

## Relationships

### Entity Relationship Diagram

```
NavigationState (1)
  ├── currentTab: 'news'
  └── scrollPositions, filters
       ↓
CacheEntry<NewsItem[]> (*)
  ├── key: 'news:list:page1'
  ├── data: [NewsItem, ...]
  ├── metadata: CacheMetadata
  └── size: 2048 bytes
       ↓
CacheConfig (1)
  ├── key: 'news'
  ├── ttl: 15 * 60 * 1000 (15 min)
  └── storage: 'indexeddb'
       ↓
CacheMetadata (1)
  ├── createdAt, lastAccessedAt
  ├── expiresAt (based on ttl)
  └── version: '1.0.0'
```

**Relationships**:

1. **NavigationState → CacheEntry** (1:N)
   - Each tab has multiple cached entries (list, pagination, details)
   - Example: `news` tab has `news:list:page1`, `news:list:page2`, `news:detail:123`

2. **CacheEntry → CacheConfig** (N:1)
   - Multiple entries follow the same config (same TTL, storage backend)
   - Example: All `news:*` entries use `CacheConfig['news']` (15 min TTL)

3. **CacheEntry → CacheMetadata** (1:1)
   - Each entry has exactly one metadata object (embedded)
   - Metadata tracks entry lifecycle (created, accessed, expires)

4. **CacheConfig → CacheMetadata** (1:N)
   - Config defines TTL, metadata stores actual expiration timestamp
   - Example: `CacheConfig.ttl = 15min` → `CacheMetadata.expiresAt = createdAt + 15min`

---

## Data Flow

### Cache Write Flow

```
User Action (navigate to News tab)
  ↓
Check Cache (cacheManager.get('news:list:page1'))
  ↓ (cache miss)
Fetch from API (GET /api/news?page=1)
  ↓
Create CacheEntry
  ├── key: 'news:list:page1'
  ├── data: NewsItem[]
  ├── metadata: { createdAt: now, expiresAt: now + 15min, ... }
  └── size: calculateSize(data)
  ↓
Write to IndexedDB (cacheEntries.put(entry))
  ↓
Check Total Size (sum of all entry.size)
  ↓ (if > 200MB)
Trigger LRU Eviction
  ├── Sort by lastAccessedAt (oldest first)
  ├── Delete oldest entries until size ≤ 200MB
  └── Update size tracking
  ↓
Return Data to UI
```

### Cache Read Flow

```
User Action (navigate to News tab)
  ↓
Check Cache (cacheManager.get('news:list:page1'))
  ↓ (cache hit)
Read CacheEntry from IndexedDB
  ↓
Check TTL (now < entry.metadata.expiresAt?)
  ↓ (fresh - TTL not expired)
Update lastAccessedAt (entry.metadata.lastAccessedAt = now)
  ↓
Write Back to IndexedDB (for LRU tracking)
  ↓
Return Data to UI (instant display)

--- OR (if TTL expired) ---

  ↓ (stale - TTL expired)
Return Stale Data to UI (instant display)
  ↓
Trigger Background Refresh
  ├── Fetch from API (GET /api/news?page=1)
  ├── Create new CacheEntry
  ├── Write to IndexedDB
  └── Update UI with fresh data (fade transition)
```

### Navigation State Flow

```
User Clicks Tab (News)
  ↓
Save Current State (before leaving current tab)
  ├── navigationState.scrollPositions.set('brands', window.scrollY)
  ├── navigationState.filters.set('brands', currentFilters)
  └── Write to IndexedDB ('navigation:state')
  ↓
Update Navigation
  ├── navigationState.history.push('brands')
  ├── navigationState.currentTab = 'news'
  └── Keep last 10 history entries only
  ↓
Load New Tab State
  ├── Read scrollPositions.get('news') → 120px
  ├── Read filters.get('news') → { search: 'fashion', ... }
  └── Restore UI state
  ↓
Fetch Tab Data (cache-first)
  ├── Check cache: cacheManager.get('news:list:page1')
  └── Return cached data or fetch fresh
  ↓
Render Tab (<100ms transition)
  ├── Apply scroll position (window.scrollTo(0, 120))
  ├── Apply filters (search: 'fashion', sortBy: 'date')
  └── Display data (from cache or skeleton + fresh)
```

---

## Validation Rules

### CacheEntry Validation

```typescript
function validateCacheEntry<T>(entry: CacheEntry<T>): boolean {
  // Key format: {type}:{subtype}:{id}
  if (!entry.key || !/^[a-z]+:[a-z]+:[a-z0-9]+$/.test(entry.key)) {
    throw new Error('Invalid cache key format');
  }
  
  // Data must be present and JSON-serializable
  if (!entry.data || typeof entry.data !== 'object') {
    throw new Error('Invalid cache data');
  }
  
  // Metadata must be valid
  if (!validateCacheMetadata(entry.metadata)) {
    throw new Error('Invalid cache metadata');
  }
  
  // Size must be positive
  if (!entry.size || entry.size <= 0) {
    throw new Error('Invalid cache size');
  }
  
  // Size must match actual data size (within 10% tolerance)
  const actualSize = calculateSize(entry.data);
  if (Math.abs(entry.size - actualSize) > actualSize * 0.1) {
    throw new Error('Cache size mismatch');
  }
  
  return true;
}
```

### CacheMetadata Validation

```typescript
function validateCacheMetadata(metadata: CacheMetadata): boolean {
  const now = Date.now();
  
  // Timestamps must be valid dates
  if (!(metadata.createdAt instanceof Date) || isNaN(metadata.createdAt.getTime())) {
    throw new Error('Invalid createdAt timestamp');
  }
  if (!(metadata.lastAccessedAt instanceof Date) || isNaN(metadata.lastAccessedAt.getTime())) {
    throw new Error('Invalid lastAccessedAt timestamp');
  }
  if (!(metadata.expiresAt instanceof Date) || isNaN(metadata.expiresAt.getTime())) {
    throw new Error('Invalid expiresAt timestamp');
  }
  
  // Timestamp ordering
  if (metadata.createdAt.getTime() > metadata.lastAccessedAt.getTime()) {
    throw new Error('createdAt must be ≤ lastAccessedAt');
  }
  if (metadata.lastAccessedAt.getTime() > now) {
    throw new Error('lastAccessedAt cannot be in the future');
  }
  if (metadata.expiresAt.getTime() <= metadata.createdAt.getTime()) {
    throw new Error('expiresAt must be > createdAt');
  }
  
  // Version format (semver)
  if (!metadata.version || !/^\d+\.\d+\.\d+$/.test(metadata.version)) {
    throw new Error('Invalid version format (must be semver)');
  }
  
  return true;
}
```

### Global Cache Size Validation

```typescript
function validateGlobalCacheSize(entries: CacheEntry<any>[]): boolean {
  const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
  const MAX_CACHE_SIZE = 200 * 1024 * 1024; // 200 MB
  
  if (totalSize > MAX_CACHE_SIZE) {
    throw new Error(`Cache size ${totalSize} exceeds limit ${MAX_CACHE_SIZE}`);
  }
  
  return true;
}
```

---

## IndexedDB Schema

### Database: `fckfsh-cache`

**Version**: 1.0.0

**Object Stores**:

1. **cache_entries**
   - **keyPath**: `key`
   - **autoIncrement**: false
   - **Indexes**:
     - `by_expires`: `metadata.expiresAt` (non-unique)
     - `by_accessed`: `metadata.lastAccessedAt` (non-unique)
     - `by_type`: `key` (extractedType, non-unique)

2. **navigation_state**
   - **keyPath**: `id` (always `'current'` - single row)
   - **autoIncrement**: false
   - **Indexes**: None

**Schema Definition**:
```typescript
import { openDB, DBSchema } from 'idb';

interface CacheDBSchema extends DBSchema {
  cache_entries: {
    key: string;
    value: CacheEntry<any>;
    indexes: {
      'by_expires': Date;
      'by_accessed': Date;
      'by_type': string;
    };
  };
  navigation_state: {
    key: string; // Always 'current'
    value: NavigationState;
  };
}

const db = await openDB<CacheDBSchema>('fckfsh-cache', 1, {
  upgrade(db) {
    // Create cache_entries store
    const cacheStore = db.createObjectStore('cache_entries', { keyPath: 'key' });
    cacheStore.createIndex('by_expires', 'metadata.expiresAt');
    cacheStore.createIndex('by_accessed', 'metadata.lastAccessedAt');
    cacheStore.createIndex('by_type', 'key', { multiEntry: false });
    
    // Create navigation_state store
    db.createObjectStore('navigation_state', { keyPath: 'id' });
  },
});
```

---

## Cache API Schema

### Cache: `fckfsh-glb-models`

**Purpose**: Store 3D GLB model files (binary assets)

**Keys**: `glb:{itemId}` (e.g., `glb:shoe-123`, `glb:shirt-456`)

**Values**: `Response` objects containing GLB Blob data

**Usage**:
```typescript
// Write GLB to Cache API
async function cacheGLBModel(itemId: string, glbBlob: Blob) {
  const cache = await caches.open('fckfsh-glb-models');
  const response = new Response(glbBlob, {
    headers: {
      'Content-Type': 'model/gltf-binary',
      'Content-Length': glbBlob.size.toString(),
    },
  });
  await cache.put(`glb:${itemId}`, response);
}

// Read GLB from Cache API
async function getCachedGLBModel(itemId: string): Promise<Blob | null> {
  const cache = await caches.open('fckfsh-glb-models');
  const response = await cache.match(`glb:${itemId}`);
  
  if (!response) {
    return null; // Cache miss
  }
  
  return await response.blob();
}
```

---

## LocalStorage Schema

### Keys:

1. **cache:version** (string)
   - Current cache schema version (e.g., `"1.0.0"`)
   - Used for migration detection

2. **cache:last_sync** (ISO timestamp)
   - Last successful data sync timestamp
   - Used for offline indicator logic

**Usage**:
```typescript
// Read cache version
const cacheVersion = localStorage.getItem('cache:version') || '0.0.0';

// Write last sync time
localStorage.setItem('cache:last_sync', new Date().toISOString());
```

---

## Migration Strategy

### Version Bumps

When cache schema changes (e.g., new field added to CacheMetadata), increment version:

- **Patch (1.0.0 → 1.0.1)**: Backward-compatible change (new optional field)
- **Minor (1.0.1 → 1.1.0)**: Backward-compatible change (new required field with default)
- **Major (1.1.0 → 2.0.0)**: Breaking change (field removed or renamed)

### Migration Process

```typescript
async function migrateCache() {
  const currentVersion = localStorage.getItem('cache:version') || '0.0.0';
  const targetVersion = '1.0.0';
  
  if (currentVersion === targetVersion) {
    return; // No migration needed
  }
  
  console.log(`Migrating cache from ${currentVersion} to ${targetVersion}`);
  
  // Clear old cache (simplest migration for v1)
  await clearAllCache();
  
  // Set new version
  localStorage.setItem('cache:version', targetVersion);
}
```

**Future Migrations** (as needed):
- 1.0.0 → 1.1.0: Add `CacheMetadata.compressionType` field (default: `'none'`)
- 1.1.0 → 2.0.0: Replace `CacheEntry.size` with `CacheEntry.stats.size` (breaking)

---

## Summary

**Total Entities**: 4 (CacheEntry, CacheMetadata, CacheConfig, NavigationState)

**Storage Backends**:
- IndexedDB: CacheEntry, NavigationState (structured data)
- Cache API: 3D GLB models (binary assets)
- LocalStorage: Version, last sync time (metadata)

**Size Limits**:
- Global cache: ≤200MB
- 3D models: ≤100MB
- Structured data: ≤100MB (news + brands + friends + user + shows)

**Performance**:
- Cache read: O(1) (IndexedDB key lookup)
- Cache write: O(1) + O(n log n) eviction (rare)
- LRU eviction: O(n log n) (sorting by lastAccessedAt)

---

**Data model completed**: 2025-10-27  
**Status**: ✅ Ready for implementation



**Feature**: 008-app-state-caching  
**Created**: 2025-10-27  
**Status**: Complete

## Overview

This document defines the data entities, relationships, and validation rules for the application caching system. All entities are client-side only (stored in IndexedDB/Cache API/LocalStorage).

---

## Entity Definitions

### 1. CacheEntry<T>

**Purpose**: Generic wrapper for all cached data with metadata

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `key` | `string` | Yes | Unique cache key (e.g., "news:list:page1") | Non-empty, matches pattern: `{type}:{subtype}:{id}` |
| `data` | `T` | Yes | Cached data (typed generic) | Valid JSON-serializable object |
| `metadata` | `CacheMetadata` | Yes | Entry metadata (timestamps, TTL, size) | Valid CacheMetadata object |
| `size` | `number` | Yes | Entry size in bytes | Positive integer, >0 |

**TypeScript Definition**:
```typescript
interface CacheEntry<T> {
  key: string;
  data: T;
  metadata: CacheMetadata;
  size: number;
}
```

**Example**:
```typescript
const newsEntry: CacheEntry<NewsItem[]> = {
  key: 'news:list:page1',
  data: [
    { id: 1, title: 'Fashion Week 2025', content: '...', createdAt: '2025-10-27T10:00:00Z' },
    { id: 2, title: 'New Brand Launch', content: '...', createdAt: '2025-10-27T09:30:00Z' },
  ],
  metadata: {
    createdAt: new Date('2025-10-27T10:05:00Z'),
    lastAccessedAt: new Date('2025-10-27T10:05:00Z'),
    expiresAt: new Date('2025-10-27T10:20:00Z'), // 15 min TTL for news
    version: '1.0.0',
    etag: 'W/"abc123"',
  },
  size: 2048, // 2KB
};
```

**Storage Location**: IndexedDB (table: `cache_entries`)

**Indexes**:
- Primary: `key` (unique)
- Secondary: `metadata.expiresAt` (for TTL queries)
- Secondary: `metadata.lastAccessedAt` (for LRU sorting)

---

### 2. CacheMetadata

**Purpose**: Metadata for cache entry lifecycle management

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `createdAt` | `Date` | Yes | Entry creation timestamp | Valid date, ≤ now |
| `lastAccessedAt` | `Date` | Yes | Last access timestamp (for LRU) | Valid date, ≥ createdAt, ≤ now |
| `expiresAt` | `Date` | Yes | TTL expiration timestamp | Valid date, > createdAt |
| `version` | `string` | Yes | Cache schema version (for migrations) | Semver format: `x.y.z` |
| `etag` | `string` | No | Optional server ETag for validation | String or undefined |

**TypeScript Definition**:
```typescript
interface CacheMetadata {
  createdAt: Date;
  lastAccessedAt: Date;
  expiresAt: Date;
  version: string;
  etag?: string;
}
```

**Example**:
```typescript
const metadata: CacheMetadata = {
  createdAt: new Date('2025-10-27T10:00:00Z'),
  lastAccessedAt: new Date('2025-10-27T10:05:00Z'), // Accessed 5 min later
  expiresAt: new Date('2025-10-27T10:30:00Z'),      // 30 min TTL (brands)
  version: '1.0.0',
  etag: 'W/"xyz789"', // From server response header
};
```

**Validation Rules**:
- `createdAt ≤ lastAccessedAt ≤ now`
- `expiresAt > createdAt`
- `version` matches regex: `/^\d+\.\d+\.\d+$/`

**State Transitions**:
```
Created (createdAt set)
  ↓
Fresh (now < expiresAt)
  ↓
Stale (now ≥ expiresAt, but still accessible)
  ↓
Expired (TTL exceeded, queued for background refresh)
  ↓
Evicted (removed by LRU when cache > 200MB)
```

---

### 3. CacheConfig

**Purpose**: Configuration for cache behavior per data type

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `key` | `string` | Yes | Data type identifier | One of: `news`, `brands`, `friends`, `user`, `shows`, `items` |
| `ttl` | `number` | Yes | Time-to-live in milliseconds | Positive integer, >0, ≤86400000 (24h max) |
| `maxSize` | `number` | Yes | Max cache size for this type (bytes) | Positive integer, >0, ≤200MB |
| `storage` | `StorageType` | Yes | Storage backend | One of: `indexeddb`, `cache-api`, `localstorage` |

**TypeScript Definition**:
```typescript
type StorageType = 'indexeddb' | 'cache-api' | 'localstorage';

interface CacheConfig {
  key: string;
  ttl: number;
  maxSize: number;
  storage: StorageType;
}
```

**Configuration Values** (from /clarify session):
```typescript
export const CACHE_CONFIGS: Record<string, CacheConfig> = {
  news: {
    key: 'news',
    ttl: 15 * 60 * 1000,        // 15 minutes
    maxSize: 20 * 1024 * 1024,  // 20 MB
    storage: 'indexeddb',
  },
  brands: {
    key: 'brands',
    ttl: 30 * 60 * 1000,        // 30 minutes
    maxSize: 20 * 1024 * 1024,  // 20 MB
    storage: 'indexeddb',
  },
  friends: {
    key: 'friends',
    ttl: 60 * 60 * 1000,        // 1 hour
    maxSize: 20 * 1024 * 1024,  // 20 MB
    storage: 'indexeddb',
  },
  user: {
    key: 'user',
    ttl: 60 * 60 * 1000,        // 1 hour
    maxSize: 5 * 1024 * 1024,   // 5 MB
    storage: 'indexeddb',
  },
  shows: {
    key: 'shows',
    ttl: 30 * 60 * 1000,        // 30 minutes
    maxSize: 15 * 1024 * 1024,  // 15 MB
    storage: 'indexeddb',
  },
  items: {
    key: 'items',
    ttl: 60 * 60 * 1000,        // 1 hour (3D models rarely change)
    maxSize: 100 * 1024 * 1024, // 100 MB (GLB models)
    storage: 'cache-api',       // Cache API for binary assets
  },
};
```

**Storage Location**: LocalStorage (key: `cache:config`, JSON serialized)

**Validation Rules**:
- `ttl` must be >0 and ≤24 hours
- `maxSize` must be >0 and ≤200MB (global limit)
- Sum of all `maxSize` ≤200MB (enforced across all types)

---

### 4. NavigationState

**Purpose**: Track tab navigation state for instant switching

**Fields**:

| Field | Type | Required | Description | Validation |
|-------|------|----------|-------------|------------|
| `currentTab` | `string` | Yes | Active tab identifier | One of: `home`, `brands`, `news`, `friends`, `menu` |
| `history` | `string[]` | Yes | Navigation history stack (last 10 tabs) | Array of valid tab names, max length 10 |
| `scrollPositions` | `Map<string, number>` | Yes | Saved scroll positions per tab (px) | Map of tab → scroll position (≥0) |
| `filters` | `Map<string, any>` | Yes | Saved filters per tab (search, sort, etc.) | Map of tab → filter object |

**TypeScript Definition**:
```typescript
type TabName = 'home' | 'brands' | 'news' | 'friends' | 'menu';

interface NavigationState {
  currentTab: TabName;
  history: TabName[];
  scrollPositions: Map<TabName, number>;
  filters: Map<TabName, Record<string, any>>;
}
```

**Example**:
```typescript
const navState: NavigationState = {
  currentTab: 'news',
  history: ['home', 'brands', 'news'], // User path: home → brands → news
  scrollPositions: new Map([
    ['home', 0],
    ['brands', 450],   // Scrolled 450px down
    ['news', 120],     // Scrolled 120px down
    ['friends', 0],
  ]),
  filters: new Map([
    ['news', { search: 'fashion', sortBy: 'date', category: 'all' }],
    ['brands', { sortBy: 'popularity', filterBy: 'verified' }],
  ]),
};
```

**Storage Location**: Zustand store (in-memory) + IndexedDB persistence (key: `navigation:state`)

**Validation Rules**:
- `currentTab` must be valid tab name
- `history.length` ≤10 (keep last 10 only)
- `scrollPositions` values must be ≥0
- `filters` values must be JSON-serializable

**State Transitions**:
```
Idle (no navigation)
  ↓
Navigating (user clicks tab)
  ↓ (save current state: scroll position, filters)
  ↓
Loading (check cache for new tab data)
  ↓ (restore saved state: scroll position, filters)
  ↓
Loaded (tab rendered with cached/fresh data)
  ↓
Cached (tab state saved for future navigation)
```

---

## Relationships

### Entity Relationship Diagram

```
NavigationState (1)
  ├── currentTab: 'news'
  └── scrollPositions, filters
       ↓
CacheEntry<NewsItem[]> (*)
  ├── key: 'news:list:page1'
  ├── data: [NewsItem, ...]
  ├── metadata: CacheMetadata
  └── size: 2048 bytes
       ↓
CacheConfig (1)
  ├── key: 'news'
  ├── ttl: 15 * 60 * 1000 (15 min)
  └── storage: 'indexeddb'
       ↓
CacheMetadata (1)
  ├── createdAt, lastAccessedAt
  ├── expiresAt (based on ttl)
  └── version: '1.0.0'
```

**Relationships**:

1. **NavigationState → CacheEntry** (1:N)
   - Each tab has multiple cached entries (list, pagination, details)
   - Example: `news` tab has `news:list:page1`, `news:list:page2`, `news:detail:123`

2. **CacheEntry → CacheConfig** (N:1)
   - Multiple entries follow the same config (same TTL, storage backend)
   - Example: All `news:*` entries use `CacheConfig['news']` (15 min TTL)

3. **CacheEntry → CacheMetadata** (1:1)
   - Each entry has exactly one metadata object (embedded)
   - Metadata tracks entry lifecycle (created, accessed, expires)

4. **CacheConfig → CacheMetadata** (1:N)
   - Config defines TTL, metadata stores actual expiration timestamp
   - Example: `CacheConfig.ttl = 15min` → `CacheMetadata.expiresAt = createdAt + 15min`

---

## Data Flow

### Cache Write Flow

```
User Action (navigate to News tab)
  ↓
Check Cache (cacheManager.get('news:list:page1'))
  ↓ (cache miss)
Fetch from API (GET /api/news?page=1)
  ↓
Create CacheEntry
  ├── key: 'news:list:page1'
  ├── data: NewsItem[]
  ├── metadata: { createdAt: now, expiresAt: now + 15min, ... }
  └── size: calculateSize(data)
  ↓
Write to IndexedDB (cacheEntries.put(entry))
  ↓
Check Total Size (sum of all entry.size)
  ↓ (if > 200MB)
Trigger LRU Eviction
  ├── Sort by lastAccessedAt (oldest first)
  ├── Delete oldest entries until size ≤ 200MB
  └── Update size tracking
  ↓
Return Data to UI
```

### Cache Read Flow

```
User Action (navigate to News tab)
  ↓
Check Cache (cacheManager.get('news:list:page1'))
  ↓ (cache hit)
Read CacheEntry from IndexedDB
  ↓
Check TTL (now < entry.metadata.expiresAt?)
  ↓ (fresh - TTL not expired)
Update lastAccessedAt (entry.metadata.lastAccessedAt = now)
  ↓
Write Back to IndexedDB (for LRU tracking)
  ↓
Return Data to UI (instant display)

--- OR (if TTL expired) ---

  ↓ (stale - TTL expired)
Return Stale Data to UI (instant display)
  ↓
Trigger Background Refresh
  ├── Fetch from API (GET /api/news?page=1)
  ├── Create new CacheEntry
  ├── Write to IndexedDB
  └── Update UI with fresh data (fade transition)
```

### Navigation State Flow

```
User Clicks Tab (News)
  ↓
Save Current State (before leaving current tab)
  ├── navigationState.scrollPositions.set('brands', window.scrollY)
  ├── navigationState.filters.set('brands', currentFilters)
  └── Write to IndexedDB ('navigation:state')
  ↓
Update Navigation
  ├── navigationState.history.push('brands')
  ├── navigationState.currentTab = 'news'
  └── Keep last 10 history entries only
  ↓
Load New Tab State
  ├── Read scrollPositions.get('news') → 120px
  ├── Read filters.get('news') → { search: 'fashion', ... }
  └── Restore UI state
  ↓
Fetch Tab Data (cache-first)
  ├── Check cache: cacheManager.get('news:list:page1')
  └── Return cached data or fetch fresh
  ↓
Render Tab (<100ms transition)
  ├── Apply scroll position (window.scrollTo(0, 120))
  ├── Apply filters (search: 'fashion', sortBy: 'date')
  └── Display data (from cache or skeleton + fresh)
```

---

## Validation Rules

### CacheEntry Validation

```typescript
function validateCacheEntry<T>(entry: CacheEntry<T>): boolean {
  // Key format: {type}:{subtype}:{id}
  if (!entry.key || !/^[a-z]+:[a-z]+:[a-z0-9]+$/.test(entry.key)) {
    throw new Error('Invalid cache key format');
  }
  
  // Data must be present and JSON-serializable
  if (!entry.data || typeof entry.data !== 'object') {
    throw new Error('Invalid cache data');
  }
  
  // Metadata must be valid
  if (!validateCacheMetadata(entry.metadata)) {
    throw new Error('Invalid cache metadata');
  }
  
  // Size must be positive
  if (!entry.size || entry.size <= 0) {
    throw new Error('Invalid cache size');
  }
  
  // Size must match actual data size (within 10% tolerance)
  const actualSize = calculateSize(entry.data);
  if (Math.abs(entry.size - actualSize) > actualSize * 0.1) {
    throw new Error('Cache size mismatch');
  }
  
  return true;
}
```

### CacheMetadata Validation

```typescript
function validateCacheMetadata(metadata: CacheMetadata): boolean {
  const now = Date.now();
  
  // Timestamps must be valid dates
  if (!(metadata.createdAt instanceof Date) || isNaN(metadata.createdAt.getTime())) {
    throw new Error('Invalid createdAt timestamp');
  }
  if (!(metadata.lastAccessedAt instanceof Date) || isNaN(metadata.lastAccessedAt.getTime())) {
    throw new Error('Invalid lastAccessedAt timestamp');
  }
  if (!(metadata.expiresAt instanceof Date) || isNaN(metadata.expiresAt.getTime())) {
    throw new Error('Invalid expiresAt timestamp');
  }
  
  // Timestamp ordering
  if (metadata.createdAt.getTime() > metadata.lastAccessedAt.getTime()) {
    throw new Error('createdAt must be ≤ lastAccessedAt');
  }
  if (metadata.lastAccessedAt.getTime() > now) {
    throw new Error('lastAccessedAt cannot be in the future');
  }
  if (metadata.expiresAt.getTime() <= metadata.createdAt.getTime()) {
    throw new Error('expiresAt must be > createdAt');
  }
  
  // Version format (semver)
  if (!metadata.version || !/^\d+\.\d+\.\d+$/.test(metadata.version)) {
    throw new Error('Invalid version format (must be semver)');
  }
  
  return true;
}
```

### Global Cache Size Validation

```typescript
function validateGlobalCacheSize(entries: CacheEntry<any>[]): boolean {
  const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
  const MAX_CACHE_SIZE = 200 * 1024 * 1024; // 200 MB
  
  if (totalSize > MAX_CACHE_SIZE) {
    throw new Error(`Cache size ${totalSize} exceeds limit ${MAX_CACHE_SIZE}`);
  }
  
  return true;
}
```

---

## IndexedDB Schema

### Database: `fckfsh-cache`

**Version**: 1.0.0

**Object Stores**:

1. **cache_entries**
   - **keyPath**: `key`
   - **autoIncrement**: false
   - **Indexes**:
     - `by_expires`: `metadata.expiresAt` (non-unique)
     - `by_accessed`: `metadata.lastAccessedAt` (non-unique)
     - `by_type`: `key` (extractedType, non-unique)

2. **navigation_state**
   - **keyPath**: `id` (always `'current'` - single row)
   - **autoIncrement**: false
   - **Indexes**: None

**Schema Definition**:
```typescript
import { openDB, DBSchema } from 'idb';

interface CacheDBSchema extends DBSchema {
  cache_entries: {
    key: string;
    value: CacheEntry<any>;
    indexes: {
      'by_expires': Date;
      'by_accessed': Date;
      'by_type': string;
    };
  };
  navigation_state: {
    key: string; // Always 'current'
    value: NavigationState;
  };
}

const db = await openDB<CacheDBSchema>('fckfsh-cache', 1, {
  upgrade(db) {
    // Create cache_entries store
    const cacheStore = db.createObjectStore('cache_entries', { keyPath: 'key' });
    cacheStore.createIndex('by_expires', 'metadata.expiresAt');
    cacheStore.createIndex('by_accessed', 'metadata.lastAccessedAt');
    cacheStore.createIndex('by_type', 'key', { multiEntry: false });
    
    // Create navigation_state store
    db.createObjectStore('navigation_state', { keyPath: 'id' });
  },
});
```

---

## Cache API Schema

### Cache: `fckfsh-glb-models`

**Purpose**: Store 3D GLB model files (binary assets)

**Keys**: `glb:{itemId}` (e.g., `glb:shoe-123`, `glb:shirt-456`)

**Values**: `Response` objects containing GLB Blob data

**Usage**:
```typescript
// Write GLB to Cache API
async function cacheGLBModel(itemId: string, glbBlob: Blob) {
  const cache = await caches.open('fckfsh-glb-models');
  const response = new Response(glbBlob, {
    headers: {
      'Content-Type': 'model/gltf-binary',
      'Content-Length': glbBlob.size.toString(),
    },
  });
  await cache.put(`glb:${itemId}`, response);
}

// Read GLB from Cache API
async function getCachedGLBModel(itemId: string): Promise<Blob | null> {
  const cache = await caches.open('fckfsh-glb-models');
  const response = await cache.match(`glb:${itemId}`);
  
  if (!response) {
    return null; // Cache miss
  }
  
  return await response.blob();
}
```

---

## LocalStorage Schema

### Keys:

1. **cache:version** (string)
   - Current cache schema version (e.g., `"1.0.0"`)
   - Used for migration detection

2. **cache:last_sync** (ISO timestamp)
   - Last successful data sync timestamp
   - Used for offline indicator logic

**Usage**:
```typescript
// Read cache version
const cacheVersion = localStorage.getItem('cache:version') || '0.0.0';

// Write last sync time
localStorage.setItem('cache:last_sync', new Date().toISOString());
```

---

## Migration Strategy

### Version Bumps

When cache schema changes (e.g., new field added to CacheMetadata), increment version:

- **Patch (1.0.0 → 1.0.1)**: Backward-compatible change (new optional field)
- **Minor (1.0.1 → 1.1.0)**: Backward-compatible change (new required field with default)
- **Major (1.1.0 → 2.0.0)**: Breaking change (field removed or renamed)

### Migration Process

```typescript
async function migrateCache() {
  const currentVersion = localStorage.getItem('cache:version') || '0.0.0';
  const targetVersion = '1.0.0';
  
  if (currentVersion === targetVersion) {
    return; // No migration needed
  }
  
  console.log(`Migrating cache from ${currentVersion} to ${targetVersion}`);
  
  // Clear old cache (simplest migration for v1)
  await clearAllCache();
  
  // Set new version
  localStorage.setItem('cache:version', targetVersion);
}
```

**Future Migrations** (as needed):
- 1.0.0 → 1.1.0: Add `CacheMetadata.compressionType` field (default: `'none'`)
- 1.1.0 → 2.0.0: Replace `CacheEntry.size` with `CacheEntry.stats.size` (breaking)

---

## Summary

**Total Entities**: 4 (CacheEntry, CacheMetadata, CacheConfig, NavigationState)

**Storage Backends**:
- IndexedDB: CacheEntry, NavigationState (structured data)
- Cache API: 3D GLB models (binary assets)
- LocalStorage: Version, last sync time (metadata)

**Size Limits**:
- Global cache: ≤200MB
- 3D models: ≤100MB
- Structured data: ≤100MB (news + brands + friends + user + shows)

**Performance**:
- Cache read: O(1) (IndexedDB key lookup)
- Cache write: O(1) + O(n log n) eviction (rare)
- LRU eviction: O(n log n) (sorting by lastAccessedAt)

---

**Data model completed**: 2025-10-27  
**Status**: ✅ Ready for implementation




























