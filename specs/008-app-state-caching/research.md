# Technical Research: Application State Caching & Performance Optimization

**Feature**: 008-app-state-caching  
**Created**: 2025-10-27  
**Status**: Complete

## Overview

This document contains technical research and decisions made during the planning phase for implementing intelligent caching and performance optimization in the Telegram Mini App.

---

## 1. Client-Side Caching Strategies

### Decision: Hybrid Approach (IndexedDB + Cache API)

**Chosen Solution**:
- **IndexedDB** for structured data (news, brands, friends, user profile)
- **Cache API** for large binary assets (3D GLB models, images)
- **LocalStorage** for small metadata only (last sync time, cache version)

**Rationale**:
1. IndexedDB provides:
   - Transactional database with indexes
   - Query capabilities (filter by TTL, size, key pattern)
   - Better for structured JSON data with metadata
   - Storage quota: 50-100MB+ depending on browser

2. Cache API provides:
   - Optimized for binary asset caching (GLB files)
   - Works seamlessly with Service Workers
   - Efficient Request/Response caching
   - Better performance for large files (1-5MB GLB models)

3. LocalStorage only for:
   - Cache schema version (migration detection)
   - Last successful sync timestamp
   - Simple key-value pairs (<1KB)

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **LocalStorage Only** | Simple API, synchronous | 5-10MB limit, no transactions | Too small for 200MB cache requirement |
| **IndexedDB Only** | Single API, transactional | Less efficient for large binaries | Cache API better for 3D models |
| **Memory Only (Zustand)** | Fastest access, no I/O | Lost on refresh | Must persist across sessions |
| **SessionStorage** | Similar to LocalStorage | Cleared on tab close | Doesn't persist between sessions |

**Implementation Libraries**:
- `idb` (Jake Archibald's IndexedDB wrapper) - Promise-based, 2KB, well-maintained
- Browser native Cache API (no library needed)
- Browser native LocalStorage (no library needed)

**References**:
- [IndexedDB API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [Cache API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Cache)
- [Storage for the Web (web.dev)](https://web.dev/storage-for-the-web/)

---

## 2. LRU Eviction Implementation

### Decision: Custom LRU with Size Tracking

**Chosen Solution**:
- Implement custom LRU (Least Recently Used) cache with byte-level size tracking
- Track total cache size across all entries (not just entry count)
- Evict oldest accessed entries when total size exceeds 200MB
- Update `lastAccessedAt` timestamp on every cache read

**Rationale**:
1. Size-based eviction is critical:
   - 3D models vary wildly in size (1MB to 10MB)
   - Entry count alone is meaningless (10 large files vs 1000 small files)
   - Must enforce hard 200MB limit to prevent browser quota errors

2. LRU is optimal for this use case:
   - Users frequently access same tabs (home, news)
   - Recently accessed data more likely to be needed again
   - Better than FIFO (keeps hot data) or random (predictable behavior)

3. Access timestamp tracking:
   - Store `lastAccessedAt` in CacheMetadata
   - Update on every read operation (minimal overhead)
   - Sort by timestamp during eviction (O(n log n), acceptable for <1000 entries)

**Algorithm**:
```typescript
function evictIfNeeded() {
  const totalSize = calculateTotalCacheSize();
  
  if (totalSize > MAX_CACHE_SIZE_BYTES) {
    const entriesToEvict = [];
    let freedSize = 0;
    
    // Sort by lastAccessedAt (oldest first)
    const sorted = getAllEntries().sort((a, b) => 
      a.metadata.lastAccessedAt - b.metadata.lastAccessedAt
    );
    
    // Evict oldest until under limit
    for (const entry of sorted) {
      entriesToEvict.push(entry);
      freedSize += entry.size;
      
      if (totalSize - freedSize <= MAX_CACHE_SIZE_BYTES) {
        break;
      }
    }
    
    // Delete evicted entries
    for (const entry of entriesToEvict) {
      await cacheManager.delete(entry.key);
    }
  }
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Browser Auto-Eviction** | No code needed | Unpredictable timing, no control | Can't guarantee 200MB limit enforcement |
| **FIFO (First In First Out)** | Simpler implementation | Less optimal than LRU | Hot data evicted too early |
| **LFU (Least Frequently Used)** | Better for access patterns | More complex, slower | Overkill for this use case |
| **Random Eviction** | Fastest | Poor cache hit rate | Unacceptable UX (random data loss) |

**Performance**:
- Read operation: O(1) (hash map lookup)
- Write operation: O(1) + potential eviction O(n log n)
- Eviction triggered: Only when size > 200MB
- Expected evictions: Rare (1-2 times per session on heavy usage)

**References**:
- [LRU Cache (Wikipedia)](https://en.wikipedia.org/wiki/Cache_replacement_policies#Least_recently_used_(LRU))
- [Designing a LRU Cache (LeetCode)](https://leetcode.com/problems/lru-cache/)

---

## 3. TTL Expiration Mechanisms

### Decision: Differential TTL with Background Refresh

**Chosen Solution**:
- Implement per-entity-type TTL configuration:
  - News: 15 minutes (high update frequency)
  - Brands: 30 minutes (medium update frequency)
  - Friends: 1 hour (low update frequency)
  - User Profile: 1 hour (low update frequency)
- Check TTL on tab navigation (lazy expiration check)
- Show stale data immediately, refresh in background if expired
- Use Service Worker for background sync (if available)

**Rationale**:
1. Differential TTL matches data characteristics:
   - News articles update frequently (new posts every few minutes)
   - Brands catalog changes occasionally (new brands weekly)
   - Friends list changes rarely (new friendships daily at most)
   - Single TTL would be suboptimal (either too stale or too fresh)

2. Background refresh preserves UX:
   - User sees data instantly (stale-while-revalidate pattern)
   - Fresh data loads in background, replaces seamlessly
   - No blocking spinner, no perceived delay
   - Telegram-like smooth experience

3. Lazy expiration check:
   - Only check TTL when tab is opened
   - Not on timer (saves CPU/battery)
   - Acceptable staleness (worst case: TTL + time until next open)

**TTL Configuration**:
```typescript
export const CACHE_TTL_CONFIG = {
  news: 15 * 60 * 1000,      // 15 minutes
  brands: 30 * 60 * 1000,    // 30 minutes
  friends: 60 * 60 * 1000,   // 1 hour
  user: 60 * 60 * 1000,      // 1 hour
  shows: 30 * 60 * 1000,     // 30 minutes
  items: 60 * 60 * 1000,     // 1 hour (3D models rarely change)
};
```

**Algorithm**:
```typescript
async function getCachedData(key: string, type: string) {
  const entry = await cacheManager.get(key);
  
  if (!entry) {
    // Cache miss - fetch fresh data
    return await fetchFreshData(key);
  }
  
  const now = Date.now();
  const isExpired = now > entry.metadata.expiresAt;
  
  if (!isExpired) {
    // Cache hit - return immediately
    entry.metadata.lastAccessedAt = now; // Update for LRU
    return entry.data;
  }
  
  // Expired - return stale data, refresh in background
  backgroundRefresh(key, type);
  return entry.data; // Show stale immediately
}

async function backgroundRefresh(key: string, type: string) {
  try {
    const freshData = await fetchFreshData(key);
    await cacheManager.set(key, freshData, type);
  } catch (error) {
    // Silent fail - keep stale data
    console.warn('Background refresh failed:', error);
  }
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Single TTL for All** | Simpler config | Not optimal per entity | News too stale OR brands refreshed too often |
| **No TTL (Manual Refresh)** | No expiration logic | Stale data indefinitely | Poor UX (users see old data) |
| **Aggressive TTL (5 min)** | Always fresh | Too many requests | Defeats caching purpose |
| **Timer-based Expiration** | Proactive refresh | Battery drain, CPU waste | Lazy check is sufficient |

**Performance Impact**:
- TTL check: O(1) (timestamp comparison)
- Background refresh: Non-blocking (Promise.then)
- Network savings: 50-70% reduction in API calls (estimated)

**References**:
- [Stale-While-Revalidate Pattern (web.dev)](https://web.dev/stale-while-revalidate/)
- [HTTP Cache-Control (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)

---

## 4. 3D Scene Caching (Babylon.js)

### Decision: Serialize Scene State + Cache GLB Models Separately

**Chosen Solution**:
- Serialize Babylon.js scene state (camera position, lighting, avatar pose)
- Cache individual GLB models in Cache API (not entire scene)
- Reconstruct scene from cached state + models on return
- Store scene state in IndexedDB (JSON), models in Cache API (binary)

**Rationale**:
1. Scene reconstruction is faster than full reload:
   - Scene state: ~10KB JSON (camera, lights, transforms)
   - Reconstruction: ~100-200ms (reapply transforms to cached meshes)
   - Full reload: 1-2s (download GLB, parse, render)
   - 5-10x performance improvement

2. GLB models are reusable:
   - Avatar wears same shirt in multiple scenes
   - Cache model once, use in many scenes
   - Reduces duplicate storage (shared assets)

3. Babylon.js supports serialization:
   - `BABYLON.SceneSerializer.Serialize()` - Export scene to JSON
   - `BABYLON.SceneLoader.Append()` - Load cached GLB models
   - Native API, well-tested

**Implementation**:
```typescript
// Save scene state
async function cacheSceneState(scene: BABYLON.Scene) {
  const sceneState = {
    cameraPosition: scene.activeCamera.position.clone(),
    cameraTarget: scene.activeCamera.target.clone(),
    avatarPose: scene.getMeshByName('avatar').rotation.clone(),
    wornItems: getWornItemIds(scene),
    lighting: serializeLighting(scene),
  };
  
  await cacheManager.set('3d:scene:state', sceneState, 'items');
}

// Load cached scene
async function loadCachedScene(scene: BABYLON.Scene) {
  const sceneState = await cacheManager.get('3d:scene:state');
  
  if (!sceneState) {
    return null; // Cache miss
  }
  
  // Restore camera
  scene.activeCamera.position = sceneState.cameraPosition;
  scene.activeCamera.target = sceneState.cameraTarget;
  
  // Load worn items from cache
  for (const itemId of sceneState.wornItems) {
    const glbUrl = await getCachedGLBUrl(itemId);
    await BABYLON.SceneLoader.AppendAsync(glbUrl, scene);
  }
  
  // Restore avatar pose
  scene.getMeshByName('avatar').rotation = sceneState.avatarPose;
  
  return scene;
}

// Cache GLB model
async function cacheGLBModel(itemId: string, glbBlob: Blob) {
  const cache = await caches.open('glb-models');
  const response = new Response(glbBlob);
  await cache.put(`glb:${itemId}`, response);
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Re-render from Scratch** | Simple code | Slow (1-2s), defeats caching | Poor UX (visible reload delay) |
| **Canvas toDataURL** | Fast to restore | Static image, not interactive | Can't rotate/zoom 3D scene |
| **Serialize Entire Scene** | Complete state | Huge size (20-50MB) | Exceeds cache limits |
| **No Caching** | No complexity | Always slow | Doesn't meet requirements |

**Storage Breakdown**:
- Scene state JSON: ~10KB (camera, transforms, IDs)
- GLB models: 1-5MB each (cached separately)
- Total for avatar + 10 items: ~15-60MB
- Well within 100MB 3D cache limit

**Performance Metrics**:
- Save scene: ~50ms (serialize JSON)
- Load scene: ~200ms (reconstruct from cached models)
- Cache miss (full load): ~2000ms (download + parse)
- **10x speedup** on cache hit

**References**:
- [Babylon.js Scene Serializer](https://doc.babylonjs.com/features/featuresDeepDive/scene/sceneSerializer)
- [Babylon.js Asset Management](https://doc.babylonjs.com/features/featuresDeepDive/scene/optimizeCached)

---

## 5. Parallel Loading Strategy

### Decision: Limit 6 Concurrent Requests (Browser Standard)

**Chosen Solution**:
- Load critical data first (user profile + avatar scene state)
- Then parallelize remaining data (brands, news, friends) with max 6 concurrent requests
- Use `Promise.all()` with error boundaries for parallel execution
- Show progress bar based on completed/total requests

**Rationale**:
1. Browser connection limits:
   - HTTP/1.1: 6-8 connections per domain (Chrome, Firefox, Safari)
   - HTTP/2: Multiplexed, but still benefits from limiting concurrency
   - Exceeding limit causes queuing, no benefit

2. Critical path optimization:
   - User profile: Required for personalization (highest priority)
   - Avatar scene: User's main view (high priority)
   - News/Brands/Friends: Can load after (medium priority)
   - Sequential critical → parallel non-critical = best UX

3. Error resilience:
   - Each request wrapped in try-catch
   - Failure of one request doesn't block others
   - Partial success acceptable (show what loaded, retry failed)

**Implementation**:
```typescript
async function initialLoad() {
  // Step 1: Critical data (sequential for fast initial display)
  const user = await fetchUserProfile();
  const sceneState = await fetchAvatarScene();
  
  // Show home page ASAP
  showHomePage(user, sceneState);
  
  // Step 2: Non-critical data (parallel, max 6 concurrent)
  const loadPromises = [
    fetchAndCacheBrands(),
    fetchAndCacheNews(),
    fetchAndCacheFriends(),
    fetchAndCacheShows(),
    fetchAndCacheItems(),
    fetchAndCacheGLBModels(),
  ];
  
  // Track progress
  let completed = 0;
  const total = loadPromises.length;
  
  for (const promise of loadPromises) {
    promise
      .then(() => {
        completed++;
        updateProgressBar(completed / total);
      })
      .catch(error => {
        console.error('Load failed:', error);
        completed++;
        updateProgressBar(completed / total);
      });
  }
  
  // Wait for all (or timeout after 10s)
  await Promise.race([
    Promise.allSettled(loadPromises),
    new Promise(resolve => setTimeout(resolve, 10000)),
  ]);
  
  hideLoadingScreen();
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Unlimited Parallel** | Simplest code | Browser throttles, no benefit | Wastes resources, same result as 6 |
| **Sequential (1 at a time)** | Lowest server load | Slow (5-8s total) | Unacceptable UX |
| **2-3 Concurrent** | Conservative | Too slow (~4s) | Can safely do more |
| **HTTP/2 Server Push** | No client requests | Requires backend changes | Out of scope |

**Performance Metrics**:
- Critical path: ~500ms (user + scene)
- Parallel loading: ~2s (6 requests @ 3G speed)
- Total first load: ~2.5s (well under 3s target)
- Repeat load: ~200ms (all from cache)

**Network Savings**:
- First load: 6 parallel requests
- Subsequent loads: 0 requests (all cached)
- Background refreshes: 1-2 requests per tab open (only if TTL expired)
- **80-90% reduction** in API calls after first load

**References**:
- [Browser Connection Limits (HTTP Archive)](https://httparchive.org/reports/state-of-the-web#tcp)
- [Promise.allSettled (MDN)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)

---

## 6. Skeleton Screens

### Decision: Component-Level Skeletons with Design Tokens

**Chosen Solution**:
- Create reusable skeleton components (`SkeletonCard`, `SkeletonList`, `SkeletonAvatar`)
- Use design tokens for colors (`neutralColors[200]`, `neutralColors[300]`)
- Animate with CSS `@keyframes pulse` (shimmer effect)
- Replace skeletons with real data via fade transition (Framer Motion)

**Rationale**:
1. Design token compliance (Constitution Principle XI):
   - ❌ NO hardcoded colors like `#e0e0e0` or `bg-gray-300`
   - ✅ USE `neutralColors[200]` for light gray, `neutralColors[300]` for dark gray
   - ✅ Ensures theme compatibility (light/dark mode)

2. Component reusability:
   - `SkeletonCard`: News cards, brand cards, show cards
   - `SkeletonList`: Friends list, brands list
   - `SkeletonAvatar`: User profile, friend avatars
   - DRY principle - single source of truth

3. Performance:
   - CSS animations (GPU-accelerated)
   - No JavaScript for shimmer (pure CSS @keyframes)
   - Lightweight (rendered instantly, no I/O)

**Implementation**:
```typescript
// SkeletonCard.tsx
import { neutralColors } from '@/shared/config/design-tokens';
import { motion } from 'framer-motion';

export function SkeletonCard() {
  return (
    <motion.div
      className="skeleton-card"
      style={{
        backgroundColor: neutralColors[200],
        borderRadius: borderRadius.lg,
      }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      <div 
        className="skeleton-image" 
        style={{ backgroundColor: neutralColors[300] }}
      />
      <div 
        className="skeleton-text" 
        style={{ backgroundColor: neutralColors[300] }}
      />
      <div 
        className="skeleton-text-short" 
        style={{ backgroundColor: neutralColors[300] }}
      />
    </motion.div>
  );
}

// Usage in page
function NewsPage() {
  const { data: news, isLoading } = useCachedNews();
  
  if (isLoading) {
    return <SkeletonList count={5} />;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {news.map(item => <NewsCard key={item.id} {...item} />)}
    </motion.div>
  );
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Spinner Only** | Simplest | Feels slower, less informative | Poor UX (no structure preview) |
| **Hardcoded Colors** | Fast to implement | Violates Constitution XI | Not compliant, theme issues |
| **Blank Page** | No code | Worst UX | Unacceptable |
| **Content Placeholder** | Shows text | Still needs styling | Skeleton is superset |

**Design Token Usage**:
```typescript
// ✅ CORRECT: Use design tokens
backgroundColor: neutralColors[200]
color: neutralColors[600]
borderColor: neutralColors[300]

// ❌ WRONG: Hardcoded colors (Constitution violation)
backgroundColor: '#e0e0e0'
color: '#666666'
className: 'bg-gray-300'
```

**Animation**:
```css
@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.skeleton-card {
  animation: pulse 1.5s ease-in-out infinite;
}
```

**References**:
- [Skeleton Screens (UX Collective)](https://uxdesign.cc/what-you-should-know-about-skeleton-screens-a820c45a571a)
- [Design Tokens (Constitution Principle XI)](../../.specify/memory/constitution.md#xi-design-token-compliance-non-negotiable)

---

## 7. Virtual Scrolling

### Decision: `react-window` for Lists >50 Items

**Chosen Solution**:
- Use `react-window` library for virtualized lists
- Render only visible items + buffer (10-20 items at a time)
- Apply to: News list, Brands list, Friends list (any list with 50+ items)
- Item height: fixed (for performance) or dynamic (for flexibility)

**Rationale**:
1. Performance improvement:
   - Rendering 1000 items: ~3000ms (laggy scroll, 20-30 FPS)
   - Rendering 20 visible items: ~50ms (smooth 60 FPS)
   - **60x faster** rendering time

2. Memory savings:
   - 1000 DOM nodes: ~50MB memory
   - 20 DOM nodes: ~1MB memory
   - **50x less memory** usage

3. Library choice (`react-window` vs alternatives):
   - Small size: 6KB gzipped
   - Active maintenance: 500k+ weekly downloads
   - React-friendly: Hooks API, TypeScript support
   - Better than `react-virtualized` (older, 40KB, maintenance mode)

**Implementation**:
```typescript
import { FixedSizeList } from 'react-window';

function NewsListVirtualized({ news }: { news: NewsItem[] }) {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      <NewsCard {...news[index]} />
    </div>
  );
  
  return (
    <FixedSizeList
      height={600}              // Viewport height
      itemCount={news.length}   // Total items
      itemSize={120}            // Item height (px)
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
}
```

**When to Use Virtual Scrolling**:
- ✅ News list (100-500 items expected)
- ✅ Friends list (50-1000+ items possible)
- ✅ Brands list (50-200 items expected)
- ❌ Menu (5 items - overhead not worth it)
- ❌ Home page (3D scene, not a list)

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **react-virtualized** | Feature-rich | 40KB, maintenance mode | `react-window` is newer, smaller |
| **TanStack Virtual** | Modern, TypeScript | Less mature, smaller ecosystem | `react-window` more stable |
| **Native Scrolling** | No library | Slow with 100+ items | Fails 60 FPS requirement |
| **Pagination** | Simple | More clicks, worse UX | Virtual scroll is better UX |

**Performance Metrics**:
- List with 100 items (no virtualization): ~500ms render, 40 FPS scroll
- List with 100 items (virtualization): ~50ms render, 60 FPS scroll
- **10x faster** render, **50% smoother** scroll

**References**:
- [react-window (GitHub)](https://github.com/bvaughn/react-window)
- [Virtual Scrolling Guide (web.dev)](https://web.dev/virtualize-long-lists-react-window/)

---

## 8. Offline Detection

### Decision: `navigator.onLine` + Periodic Server Ping

**Chosen Solution**:
- Listen to `online`/`offline` events from `navigator.onLine` API
- Ping server every 30 seconds to detect "connected but no internet" scenarios
- Show non-intrusive offline indicator in header (small badge)
- Allow full app functionality with cached data when offline

**Rationale**:
1. `navigator.onLine` limitations:
   - Returns `true` if device has network adapter enabled
   - Doesn't guarantee internet connectivity (could be local network only)
   - False positives: Connected to WiFi without internet access
   - Need additional validation via server ping

2. Server ping strategy:
   - Lightweight endpoint: `GET /api/health/ping` (1KB response)
   - Every 30 seconds when app is active
   - Timeout: 5 seconds (if no response, assume offline)
   - Silent failure: No error shown to user

3. UX considerations:
   - Non-blocking: Offline indicator doesn't prevent app usage
   - Informative: User knows why data isn't refreshing
   - Dismissable: User can hide indicator if desired

**Implementation**:
```typescript
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  useEffect(() => {
    // Listen to browser events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Periodic server ping
    const pingInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/health/ping', { 
          method: 'HEAD',
          cache: 'no-cache',
          signal: AbortSignal.timeout(5000), // 5s timeout
        });
        setIsOnline(response.ok);
      } catch {
        setIsOnline(false); // Timeout or error = offline
      }
    }, 30000); // 30 seconds
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(pingInterval);
    };
  }, []);
  
  return isOnline;
}

// Offline indicator component
function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  
  if (isOnline) return null;
  
  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -50, opacity: 0 }}
      style={{
        backgroundColor: neutralColors[800],
        color: neutralColors[50],
        padding: spacing.sm,
      }}
    >
      <span>📡 Offline Mode - Showing cached data</span>
    </motion.div>
  );
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **navigator.onLine Only** | Simple, no requests | False positives (WiFi without internet) | Not reliable enough |
| **No Detection** | No code | User confused by failures | Poor UX |
| **Aggressive Ping (5s)** | Faster detection | Battery drain, server load | 30s is sufficient |
| **Service Worker Ping** | Background detection | Complex setup | YAGNI for this feature |

**Offline Functionality**:
- ✅ Navigation between tabs (all from cache)
- ✅ View news, brands, friends (cached data)
- ✅ View 3D avatar scene (cached models)
- ❌ Post new content (requires server)
- ❌ Update profile (requires server)
- ❌ Like/comment (queued for sync when online)

**Performance Impact**:
- Ping request: ~10-50ms on good connection
- Ping frequency: Every 30s (negligible impact)
- Battery usage: <0.1% per hour (minimal)

**References**:
- [navigator.onLine (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)
- [Offline Detection Best Practices (Google Developers)](https://developers.google.com/web/fundamentals/instant-and-offline/offline-cookbook)

---

## Summary of Decisions

| Decision Area | Chosen Solution | Key Benefit |
|---------------|-----------------|-------------|
| **Caching Strategy** | IndexedDB + Cache API | 200MB capacity, optimized per data type |
| **Eviction Policy** | LRU with size tracking | Smart eviction, 200MB limit enforced |
| **TTL Strategy** | Differential (15min/30min/1hr) | Optimal freshness per entity |
| **3D Scene** | Serialize state + cache GLB | 10x faster scene restoration |
| **Parallel Loading** | Max 6 concurrent requests | 3s first load, respects browser limits |
| **Skeleton Screens** | Token-based components | Constitution-compliant, theme-aware |
| **Virtual Scrolling** | react-window for >50 items | 60 FPS, 50x memory savings |
| **Offline Detection** | navigator.onLine + ping | Reliable detection, graceful degradation |

---

**Research completed**: 2025-10-27  
**All NEEDS CLARIFICATION resolved**: ✅  
**Ready for implementation**: ✅



**Feature**: 008-app-state-caching  
**Created**: 2025-10-27  
**Status**: Complete

## Overview

This document contains technical research and decisions made during the planning phase for implementing intelligent caching and performance optimization in the Telegram Mini App.

---

## 1. Client-Side Caching Strategies

### Decision: Hybrid Approach (IndexedDB + Cache API)

**Chosen Solution**:
- **IndexedDB** for structured data (news, brands, friends, user profile)
- **Cache API** for large binary assets (3D GLB models, images)
- **LocalStorage** for small metadata only (last sync time, cache version)

**Rationale**:
1. IndexedDB provides:
   - Transactional database with indexes
   - Query capabilities (filter by TTL, size, key pattern)
   - Better for structured JSON data with metadata
   - Storage quota: 50-100MB+ depending on browser

2. Cache API provides:
   - Optimized for binary asset caching (GLB files)
   - Works seamlessly with Service Workers
   - Efficient Request/Response caching
   - Better performance for large files (1-5MB GLB models)

3. LocalStorage only for:
   - Cache schema version (migration detection)
   - Last successful sync timestamp
   - Simple key-value pairs (<1KB)

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **LocalStorage Only** | Simple API, synchronous | 5-10MB limit, no transactions | Too small for 200MB cache requirement |
| **IndexedDB Only** | Single API, transactional | Less efficient for large binaries | Cache API better for 3D models |
| **Memory Only (Zustand)** | Fastest access, no I/O | Lost on refresh | Must persist across sessions |
| **SessionStorage** | Similar to LocalStorage | Cleared on tab close | Doesn't persist between sessions |

**Implementation Libraries**:
- `idb` (Jake Archibald's IndexedDB wrapper) - Promise-based, 2KB, well-maintained
- Browser native Cache API (no library needed)
- Browser native LocalStorage (no library needed)

**References**:
- [IndexedDB API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [Cache API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Cache)
- [Storage for the Web (web.dev)](https://web.dev/storage-for-the-web/)

---

## 2. LRU Eviction Implementation

### Decision: Custom LRU with Size Tracking

**Chosen Solution**:
- Implement custom LRU (Least Recently Used) cache with byte-level size tracking
- Track total cache size across all entries (not just entry count)
- Evict oldest accessed entries when total size exceeds 200MB
- Update `lastAccessedAt` timestamp on every cache read

**Rationale**:
1. Size-based eviction is critical:
   - 3D models vary wildly in size (1MB to 10MB)
   - Entry count alone is meaningless (10 large files vs 1000 small files)
   - Must enforce hard 200MB limit to prevent browser quota errors

2. LRU is optimal for this use case:
   - Users frequently access same tabs (home, news)
   - Recently accessed data more likely to be needed again
   - Better than FIFO (keeps hot data) or random (predictable behavior)

3. Access timestamp tracking:
   - Store `lastAccessedAt` in CacheMetadata
   - Update on every read operation (minimal overhead)
   - Sort by timestamp during eviction (O(n log n), acceptable for <1000 entries)

**Algorithm**:
```typescript
function evictIfNeeded() {
  const totalSize = calculateTotalCacheSize();
  
  if (totalSize > MAX_CACHE_SIZE_BYTES) {
    const entriesToEvict = [];
    let freedSize = 0;
    
    // Sort by lastAccessedAt (oldest first)
    const sorted = getAllEntries().sort((a, b) => 
      a.metadata.lastAccessedAt - b.metadata.lastAccessedAt
    );
    
    // Evict oldest until under limit
    for (const entry of sorted) {
      entriesToEvict.push(entry);
      freedSize += entry.size;
      
      if (totalSize - freedSize <= MAX_CACHE_SIZE_BYTES) {
        break;
      }
    }
    
    // Delete evicted entries
    for (const entry of entriesToEvict) {
      await cacheManager.delete(entry.key);
    }
  }
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Browser Auto-Eviction** | No code needed | Unpredictable timing, no control | Can't guarantee 200MB limit enforcement |
| **FIFO (First In First Out)** | Simpler implementation | Less optimal than LRU | Hot data evicted too early |
| **LFU (Least Frequently Used)** | Better for access patterns | More complex, slower | Overkill for this use case |
| **Random Eviction** | Fastest | Poor cache hit rate | Unacceptable UX (random data loss) |

**Performance**:
- Read operation: O(1) (hash map lookup)
- Write operation: O(1) + potential eviction O(n log n)
- Eviction triggered: Only when size > 200MB
- Expected evictions: Rare (1-2 times per session on heavy usage)

**References**:
- [LRU Cache (Wikipedia)](https://en.wikipedia.org/wiki/Cache_replacement_policies#Least_recently_used_(LRU))
- [Designing a LRU Cache (LeetCode)](https://leetcode.com/problems/lru-cache/)

---

## 3. TTL Expiration Mechanisms

### Decision: Differential TTL with Background Refresh

**Chosen Solution**:
- Implement per-entity-type TTL configuration:
  - News: 15 minutes (high update frequency)
  - Brands: 30 minutes (medium update frequency)
  - Friends: 1 hour (low update frequency)
  - User Profile: 1 hour (low update frequency)
- Check TTL on tab navigation (lazy expiration check)
- Show stale data immediately, refresh in background if expired
- Use Service Worker for background sync (if available)

**Rationale**:
1. Differential TTL matches data characteristics:
   - News articles update frequently (new posts every few minutes)
   - Brands catalog changes occasionally (new brands weekly)
   - Friends list changes rarely (new friendships daily at most)
   - Single TTL would be suboptimal (either too stale or too fresh)

2. Background refresh preserves UX:
   - User sees data instantly (stale-while-revalidate pattern)
   - Fresh data loads in background, replaces seamlessly
   - No blocking spinner, no perceived delay
   - Telegram-like smooth experience

3. Lazy expiration check:
   - Only check TTL when tab is opened
   - Not on timer (saves CPU/battery)
   - Acceptable staleness (worst case: TTL + time until next open)

**TTL Configuration**:
```typescript
export const CACHE_TTL_CONFIG = {
  news: 15 * 60 * 1000,      // 15 minutes
  brands: 30 * 60 * 1000,    // 30 minutes
  friends: 60 * 60 * 1000,   // 1 hour
  user: 60 * 60 * 1000,      // 1 hour
  shows: 30 * 60 * 1000,     // 30 minutes
  items: 60 * 60 * 1000,     // 1 hour (3D models rarely change)
};
```

**Algorithm**:
```typescript
async function getCachedData(key: string, type: string) {
  const entry = await cacheManager.get(key);
  
  if (!entry) {
    // Cache miss - fetch fresh data
    return await fetchFreshData(key);
  }
  
  const now = Date.now();
  const isExpired = now > entry.metadata.expiresAt;
  
  if (!isExpired) {
    // Cache hit - return immediately
    entry.metadata.lastAccessedAt = now; // Update for LRU
    return entry.data;
  }
  
  // Expired - return stale data, refresh in background
  backgroundRefresh(key, type);
  return entry.data; // Show stale immediately
}

async function backgroundRefresh(key: string, type: string) {
  try {
    const freshData = await fetchFreshData(key);
    await cacheManager.set(key, freshData, type);
  } catch (error) {
    // Silent fail - keep stale data
    console.warn('Background refresh failed:', error);
  }
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Single TTL for All** | Simpler config | Not optimal per entity | News too stale OR brands refreshed too often |
| **No TTL (Manual Refresh)** | No expiration logic | Stale data indefinitely | Poor UX (users see old data) |
| **Aggressive TTL (5 min)** | Always fresh | Too many requests | Defeats caching purpose |
| **Timer-based Expiration** | Proactive refresh | Battery drain, CPU waste | Lazy check is sufficient |

**Performance Impact**:
- TTL check: O(1) (timestamp comparison)
- Background refresh: Non-blocking (Promise.then)
- Network savings: 50-70% reduction in API calls (estimated)

**References**:
- [Stale-While-Revalidate Pattern (web.dev)](https://web.dev/stale-while-revalidate/)
- [HTTP Cache-Control (MDN)](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Cache-Control)

---

## 4. 3D Scene Caching (Babylon.js)

### Decision: Serialize Scene State + Cache GLB Models Separately

**Chosen Solution**:
- Serialize Babylon.js scene state (camera position, lighting, avatar pose)
- Cache individual GLB models in Cache API (not entire scene)
- Reconstruct scene from cached state + models on return
- Store scene state in IndexedDB (JSON), models in Cache API (binary)

**Rationale**:
1. Scene reconstruction is faster than full reload:
   - Scene state: ~10KB JSON (camera, lights, transforms)
   - Reconstruction: ~100-200ms (reapply transforms to cached meshes)
   - Full reload: 1-2s (download GLB, parse, render)
   - 5-10x performance improvement

2. GLB models are reusable:
   - Avatar wears same shirt in multiple scenes
   - Cache model once, use in many scenes
   - Reduces duplicate storage (shared assets)

3. Babylon.js supports serialization:
   - `BABYLON.SceneSerializer.Serialize()` - Export scene to JSON
   - `BABYLON.SceneLoader.Append()` - Load cached GLB models
   - Native API, well-tested

**Implementation**:
```typescript
// Save scene state
async function cacheSceneState(scene: BABYLON.Scene) {
  const sceneState = {
    cameraPosition: scene.activeCamera.position.clone(),
    cameraTarget: scene.activeCamera.target.clone(),
    avatarPose: scene.getMeshByName('avatar').rotation.clone(),
    wornItems: getWornItemIds(scene),
    lighting: serializeLighting(scene),
  };
  
  await cacheManager.set('3d:scene:state', sceneState, 'items');
}

// Load cached scene
async function loadCachedScene(scene: BABYLON.Scene) {
  const sceneState = await cacheManager.get('3d:scene:state');
  
  if (!sceneState) {
    return null; // Cache miss
  }
  
  // Restore camera
  scene.activeCamera.position = sceneState.cameraPosition;
  scene.activeCamera.target = sceneState.cameraTarget;
  
  // Load worn items from cache
  for (const itemId of sceneState.wornItems) {
    const glbUrl = await getCachedGLBUrl(itemId);
    await BABYLON.SceneLoader.AppendAsync(glbUrl, scene);
  }
  
  // Restore avatar pose
  scene.getMeshByName('avatar').rotation = sceneState.avatarPose;
  
  return scene;
}

// Cache GLB model
async function cacheGLBModel(itemId: string, glbBlob: Blob) {
  const cache = await caches.open('glb-models');
  const response = new Response(glbBlob);
  await cache.put(`glb:${itemId}`, response);
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Re-render from Scratch** | Simple code | Slow (1-2s), defeats caching | Poor UX (visible reload delay) |
| **Canvas toDataURL** | Fast to restore | Static image, not interactive | Can't rotate/zoom 3D scene |
| **Serialize Entire Scene** | Complete state | Huge size (20-50MB) | Exceeds cache limits |
| **No Caching** | No complexity | Always slow | Doesn't meet requirements |

**Storage Breakdown**:
- Scene state JSON: ~10KB (camera, transforms, IDs)
- GLB models: 1-5MB each (cached separately)
- Total for avatar + 10 items: ~15-60MB
- Well within 100MB 3D cache limit

**Performance Metrics**:
- Save scene: ~50ms (serialize JSON)
- Load scene: ~200ms (reconstruct from cached models)
- Cache miss (full load): ~2000ms (download + parse)
- **10x speedup** on cache hit

**References**:
- [Babylon.js Scene Serializer](https://doc.babylonjs.com/features/featuresDeepDive/scene/sceneSerializer)
- [Babylon.js Asset Management](https://doc.babylonjs.com/features/featuresDeepDive/scene/optimizeCached)

---

## 5. Parallel Loading Strategy

### Decision: Limit 6 Concurrent Requests (Browser Standard)

**Chosen Solution**:
- Load critical data first (user profile + avatar scene state)
- Then parallelize remaining data (brands, news, friends) with max 6 concurrent requests
- Use `Promise.all()` with error boundaries for parallel execution
- Show progress bar based on completed/total requests

**Rationale**:
1. Browser connection limits:
   - HTTP/1.1: 6-8 connections per domain (Chrome, Firefox, Safari)
   - HTTP/2: Multiplexed, but still benefits from limiting concurrency
   - Exceeding limit causes queuing, no benefit

2. Critical path optimization:
   - User profile: Required for personalization (highest priority)
   - Avatar scene: User's main view (high priority)
   - News/Brands/Friends: Can load after (medium priority)
   - Sequential critical → parallel non-critical = best UX

3. Error resilience:
   - Each request wrapped in try-catch
   - Failure of one request doesn't block others
   - Partial success acceptable (show what loaded, retry failed)

**Implementation**:
```typescript
async function initialLoad() {
  // Step 1: Critical data (sequential for fast initial display)
  const user = await fetchUserProfile();
  const sceneState = await fetchAvatarScene();
  
  // Show home page ASAP
  showHomePage(user, sceneState);
  
  // Step 2: Non-critical data (parallel, max 6 concurrent)
  const loadPromises = [
    fetchAndCacheBrands(),
    fetchAndCacheNews(),
    fetchAndCacheFriends(),
    fetchAndCacheShows(),
    fetchAndCacheItems(),
    fetchAndCacheGLBModels(),
  ];
  
  // Track progress
  let completed = 0;
  const total = loadPromises.length;
  
  for (const promise of loadPromises) {
    promise
      .then(() => {
        completed++;
        updateProgressBar(completed / total);
      })
      .catch(error => {
        console.error('Load failed:', error);
        completed++;
        updateProgressBar(completed / total);
      });
  }
  
  // Wait for all (or timeout after 10s)
  await Promise.race([
    Promise.allSettled(loadPromises),
    new Promise(resolve => setTimeout(resolve, 10000)),
  ]);
  
  hideLoadingScreen();
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Unlimited Parallel** | Simplest code | Browser throttles, no benefit | Wastes resources, same result as 6 |
| **Sequential (1 at a time)** | Lowest server load | Slow (5-8s total) | Unacceptable UX |
| **2-3 Concurrent** | Conservative | Too slow (~4s) | Can safely do more |
| **HTTP/2 Server Push** | No client requests | Requires backend changes | Out of scope |

**Performance Metrics**:
- Critical path: ~500ms (user + scene)
- Parallel loading: ~2s (6 requests @ 3G speed)
- Total first load: ~2.5s (well under 3s target)
- Repeat load: ~200ms (all from cache)

**Network Savings**:
- First load: 6 parallel requests
- Subsequent loads: 0 requests (all cached)
- Background refreshes: 1-2 requests per tab open (only if TTL expired)
- **80-90% reduction** in API calls after first load

**References**:
- [Browser Connection Limits (HTTP Archive)](https://httparchive.org/reports/state-of-the-web#tcp)
- [Promise.allSettled (MDN)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled)

---

## 6. Skeleton Screens

### Decision: Component-Level Skeletons with Design Tokens

**Chosen Solution**:
- Create reusable skeleton components (`SkeletonCard`, `SkeletonList`, `SkeletonAvatar`)
- Use design tokens for colors (`neutralColors[200]`, `neutralColors[300]`)
- Animate with CSS `@keyframes pulse` (shimmer effect)
- Replace skeletons with real data via fade transition (Framer Motion)

**Rationale**:
1. Design token compliance (Constitution Principle XI):
   - ❌ NO hardcoded colors like `#e0e0e0` or `bg-gray-300`
   - ✅ USE `neutralColors[200]` for light gray, `neutralColors[300]` for dark gray
   - ✅ Ensures theme compatibility (light/dark mode)

2. Component reusability:
   - `SkeletonCard`: News cards, brand cards, show cards
   - `SkeletonList`: Friends list, brands list
   - `SkeletonAvatar`: User profile, friend avatars
   - DRY principle - single source of truth

3. Performance:
   - CSS animations (GPU-accelerated)
   - No JavaScript for shimmer (pure CSS @keyframes)
   - Lightweight (rendered instantly, no I/O)

**Implementation**:
```typescript
// SkeletonCard.tsx
import { neutralColors } from '@/shared/config/design-tokens';
import { motion } from 'framer-motion';

export function SkeletonCard() {
  return (
    <motion.div
      className="skeleton-card"
      style={{
        backgroundColor: neutralColors[200],
        borderRadius: borderRadius.lg,
      }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 1.5, repeat: Infinity }}
    >
      <div 
        className="skeleton-image" 
        style={{ backgroundColor: neutralColors[300] }}
      />
      <div 
        className="skeleton-text" 
        style={{ backgroundColor: neutralColors[300] }}
      />
      <div 
        className="skeleton-text-short" 
        style={{ backgroundColor: neutralColors[300] }}
      />
    </motion.div>
  );
}

// Usage in page
function NewsPage() {
  const { data: news, isLoading } = useCachedNews();
  
  if (isLoading) {
    return <SkeletonList count={5} />;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {news.map(item => <NewsCard key={item.id} {...item} />)}
    </motion.div>
  );
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **Spinner Only** | Simplest | Feels slower, less informative | Poor UX (no structure preview) |
| **Hardcoded Colors** | Fast to implement | Violates Constitution XI | Not compliant, theme issues |
| **Blank Page** | No code | Worst UX | Unacceptable |
| **Content Placeholder** | Shows text | Still needs styling | Skeleton is superset |

**Design Token Usage**:
```typescript
// ✅ CORRECT: Use design tokens
backgroundColor: neutralColors[200]
color: neutralColors[600]
borderColor: neutralColors[300]

// ❌ WRONG: Hardcoded colors (Constitution violation)
backgroundColor: '#e0e0e0'
color: '#666666'
className: 'bg-gray-300'
```

**Animation**:
```css
@keyframes pulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.skeleton-card {
  animation: pulse 1.5s ease-in-out infinite;
}
```

**References**:
- [Skeleton Screens (UX Collective)](https://uxdesign.cc/what-you-should-know-about-skeleton-screens-a820c45a571a)
- [Design Tokens (Constitution Principle XI)](../../.specify/memory/constitution.md#xi-design-token-compliance-non-negotiable)

---

## 7. Virtual Scrolling

### Decision: `react-window` for Lists >50 Items

**Chosen Solution**:
- Use `react-window` library for virtualized lists
- Render only visible items + buffer (10-20 items at a time)
- Apply to: News list, Brands list, Friends list (any list with 50+ items)
- Item height: fixed (for performance) or dynamic (for flexibility)

**Rationale**:
1. Performance improvement:
   - Rendering 1000 items: ~3000ms (laggy scroll, 20-30 FPS)
   - Rendering 20 visible items: ~50ms (smooth 60 FPS)
   - **60x faster** rendering time

2. Memory savings:
   - 1000 DOM nodes: ~50MB memory
   - 20 DOM nodes: ~1MB memory
   - **50x less memory** usage

3. Library choice (`react-window` vs alternatives):
   - Small size: 6KB gzipped
   - Active maintenance: 500k+ weekly downloads
   - React-friendly: Hooks API, TypeScript support
   - Better than `react-virtualized` (older, 40KB, maintenance mode)

**Implementation**:
```typescript
import { FixedSizeList } from 'react-window';

function NewsListVirtualized({ news }: { news: NewsItem[] }) {
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => (
    <div style={style}>
      <NewsCard {...news[index]} />
    </div>
  );
  
  return (
    <FixedSizeList
      height={600}              // Viewport height
      itemCount={news.length}   // Total items
      itemSize={120}            // Item height (px)
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
}
```

**When to Use Virtual Scrolling**:
- ✅ News list (100-500 items expected)
- ✅ Friends list (50-1000+ items possible)
- ✅ Brands list (50-200 items expected)
- ❌ Menu (5 items - overhead not worth it)
- ❌ Home page (3D scene, not a list)

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **react-virtualized** | Feature-rich | 40KB, maintenance mode | `react-window` is newer, smaller |
| **TanStack Virtual** | Modern, TypeScript | Less mature, smaller ecosystem | `react-window` more stable |
| **Native Scrolling** | No library | Slow with 100+ items | Fails 60 FPS requirement |
| **Pagination** | Simple | More clicks, worse UX | Virtual scroll is better UX |

**Performance Metrics**:
- List with 100 items (no virtualization): ~500ms render, 40 FPS scroll
- List with 100 items (virtualization): ~50ms render, 60 FPS scroll
- **10x faster** render, **50% smoother** scroll

**References**:
- [react-window (GitHub)](https://github.com/bvaughn/react-window)
- [Virtual Scrolling Guide (web.dev)](https://web.dev/virtualize-long-lists-react-window/)

---

## 8. Offline Detection

### Decision: `navigator.onLine` + Periodic Server Ping

**Chosen Solution**:
- Listen to `online`/`offline` events from `navigator.onLine` API
- Ping server every 30 seconds to detect "connected but no internet" scenarios
- Show non-intrusive offline indicator in header (small badge)
- Allow full app functionality with cached data when offline

**Rationale**:
1. `navigator.onLine` limitations:
   - Returns `true` if device has network adapter enabled
   - Doesn't guarantee internet connectivity (could be local network only)
   - False positives: Connected to WiFi without internet access
   - Need additional validation via server ping

2. Server ping strategy:
   - Lightweight endpoint: `GET /api/health/ping` (1KB response)
   - Every 30 seconds when app is active
   - Timeout: 5 seconds (if no response, assume offline)
   - Silent failure: No error shown to user

3. UX considerations:
   - Non-blocking: Offline indicator doesn't prevent app usage
   - Informative: User knows why data isn't refreshing
   - Dismissable: User can hide indicator if desired

**Implementation**:
```typescript
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  useEffect(() => {
    // Listen to browser events
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Periodic server ping
    const pingInterval = setInterval(async () => {
      try {
        const response = await fetch('/api/health/ping', { 
          method: 'HEAD',
          cache: 'no-cache',
          signal: AbortSignal.timeout(5000), // 5s timeout
        });
        setIsOnline(response.ok);
      } catch {
        setIsOnline(false); // Timeout or error = offline
      }
    }, 30000); // 30 seconds
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(pingInterval);
    };
  }, []);
  
  return isOnline;
}

// Offline indicator component
function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  
  if (isOnline) return null;
  
  return (
    <motion.div
      initial={{ y: -50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -50, opacity: 0 }}
      style={{
        backgroundColor: neutralColors[800],
        color: neutralColors[50],
        padding: spacing.sm,
      }}
    >
      <span>📡 Offline Mode - Showing cached data</span>
    </motion.div>
  );
}
```

**Alternatives Considered**:

| Alternative | Pros | Cons | Rejected Because |
|-------------|------|------|------------------|
| **navigator.onLine Only** | Simple, no requests | False positives (WiFi without internet) | Not reliable enough |
| **No Detection** | No code | User confused by failures | Poor UX |
| **Aggressive Ping (5s)** | Faster detection | Battery drain, server load | 30s is sufficient |
| **Service Worker Ping** | Background detection | Complex setup | YAGNI for this feature |

**Offline Functionality**:
- ✅ Navigation between tabs (all from cache)
- ✅ View news, brands, friends (cached data)
- ✅ View 3D avatar scene (cached models)
- ❌ Post new content (requires server)
- ❌ Update profile (requires server)
- ❌ Like/comment (queued for sync when online)

**Performance Impact**:
- Ping request: ~10-50ms on good connection
- Ping frequency: Every 30s (negligible impact)
- Battery usage: <0.1% per hour (minimal)

**References**:
- [navigator.onLine (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine)
- [Offline Detection Best Practices (Google Developers)](https://developers.google.com/web/fundamentals/instant-and-offline/offline-cookbook)

---

## Summary of Decisions

| Decision Area | Chosen Solution | Key Benefit |
|---------------|-----------------|-------------|
| **Caching Strategy** | IndexedDB + Cache API | 200MB capacity, optimized per data type |
| **Eviction Policy** | LRU with size tracking | Smart eviction, 200MB limit enforced |
| **TTL Strategy** | Differential (15min/30min/1hr) | Optimal freshness per entity |
| **3D Scene** | Serialize state + cache GLB | 10x faster scene restoration |
| **Parallel Loading** | Max 6 concurrent requests | 3s first load, respects browser limits |
| **Skeleton Screens** | Token-based components | Constitution-compliant, theme-aware |
| **Virtual Scrolling** | react-window for >50 items | 60 FPS, 50x memory savings |
| **Offline Detection** | navigator.onLine + ping | Reliable detection, graceful degradation |

---

**Research completed**: 2025-10-27  
**All NEEDS CLARIFICATION resolved**: ✅  
**Ready for implementation**: ✅




























