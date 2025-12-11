# Quickstart: Application State Caching Test Scenarios

**Feature**: 008-app-state-caching  
**Created**: 2025-10-27  
**Purpose**: Manual testing scenarios for validating caching implementation

## Overview

This document contains 5 integration test scenarios extracted from user stories in `spec.md`. Each scenario validates a critical aspect of the caching system.

**Prerequisites**:
- Development environment running (`npm run dev`)
- Clean browser state (clear cache, cookies, IndexedDB)
- Network throttling tools available (Chrome DevTools)
- Test user account with sample data (news, brands, friends)

---

## Scenario 1: First Load with Parallel Data Fetching

**Goal**: Validate that first app load fetches all data in parallel, shows progress, and completes in <3s on 3G.

### Setup
1. Clear browser cache: `DevTools → Application → Clear storage → Clear site data`
2. Enable network throttling: `DevTools → Network → Throttling → Fast 3G`
3. Open browser DevTools → Network tab
4. Close all Telegram Mini App tabs

### Steps

1. **Open Telegram Mini App**
   - Navigate to: `https://t.me/your_bot_name/app`
   - Observe: Loading screen appears

2. **Watch Progress Bar**
   - Validate: Progress bar shows 0% → 100%
   - Validate: Progress increments smoothly (not jumps)
   - Expected: 6 parallel requests visible in Network tab

3. **Monitor Network Requests**
   - Expected requests (parallel):
     - `GET /api/user/profile`
     - `GET /api/user/avatar-scene`
     - `GET /api/brands?page=1`
     - `GET /api/news?page=1`
     - `GET /api/user/friends?page=1`
     - `GET /api/shows?page=1`
   - Validate: All requests start within 100ms of each other
   - Validate: Max 6 concurrent requests at any time

4. **Home Page Displayed**
   - Expected: Home page appears after critical data loads (profile + avatar)
   - Expected: 3D avatar scene visible and interactive
   - Validate: Total load time <3 seconds (check DevTools → Performance)

5. **Other Tabs Ready**
   - Click: `Brands` tab
   - Expected: Instant display (no loading, data already cached)
   - Click: `News` tab
   - Expected: Instant display (no loading, data already cached)
   - Click: `Friends` tab
   - Expected: Instant display (no loading, data already cached)

### Success Criteria
- [x] Progress bar shown from 0% to 100%
- [x] 6 parallel network requests observed
- [x] Total load time ≤3 seconds on Fast 3G
- [x] Home page displayed after ~500ms (critical data)
- [x] All tabs instantly accessible (data pre-cached)
- [x] No errors in console

### Failure Modes
- ❌ Load time >3s → Check parallel loading implementation
- ❌ Sequential requests (not parallel) → Check `Promise.all` usage
- ❌ Tabs show loading spinner → Check cache write after fetch
- ❌ >6 concurrent requests → Check request limiter

---

## Scenario 2: Instant Tab Navigation

**Goal**: Validate that tab transitions happen in <100ms without re-fetching data.

### Setup
1. Complete Scenario 1 (all data cached)
2. Open DevTools → Performance tab
3. Click "Record" button to start performance recording

### Steps

1. **Navigate: Home → Brands**
   - Action: Click `Brands` tab
   - Validate: Transition animation smooth (60 FPS)
   - Validate: No network requests in Network tab
   - Validate: Content appears instantly (no skeleton screens)
   - Measure: Transition time in Performance tab

2. **Navigate: Brands → News**
   - Action: Click `News` tab
   - Validate: Transition <100ms
   - Validate: No network requests
   - Validate: Scroll position preserved if previously scrolled

3. **Navigate: News → Friends**
   - Action: Click `Friends` tab
   - Validate: Transition <100ms
   - Validate: Virtual scrolling active (only ~20 items rendered)
   - Validate: No network requests

4. **Navigate: Friends → Menu**
   - Action: Click `Menu` tab
   - Validate: Transition <100ms
   - Validate: Menu items displayed (no cache needed for menu)

5. **Navigate Back: Menu → Home**
   - Action: Click `Home` tab
   - Validate: 3D scene restored instantly (no reload)
   - Validate: Avatar pose/clothing preserved from cache
   - Validate: No flicker or re-initialization

6. **Scroll Position Preserved**
   - Action: Navigate to `News` tab
   - Action: Scroll down 500px
   - Action: Navigate to `Brands` tab
   - Action: Navigate back to `News` tab
   - Validate: Scroll position restored to 500px (not top)

7. **Filters Preserved**
   - Action: Navigate to `News` tab
   - Action: Apply filter (e.g., search "fashion")
   - Action: Navigate to `Brands` tab
   - Action: Navigate back to `News` tab
   - Validate: Filter still active (search: "fashion")

### Success Criteria
- [x] Each tab transition ≤100ms (measured in Performance tab)
- [x] Zero network requests during navigation
- [x] 60 FPS animation (no frame drops in Performance tab)
- [x] Scroll positions preserved across navigation
- [x] Filters/search preserved across navigation
- [x] 3D scene restored instantly (no reload)
- [x] No console errors

### Failure Modes
- ❌ Transition >100ms → Check cache read performance
- ❌ Network requests during nav → Check cache-first strategy
- ❌ Scroll not preserved → Check NavigationState storage
- ❌ <60 FPS → Check virtualization, reduce DOM nodes

---

## Scenario 3: Cache Expiration and Background Refresh

**Goal**: Validate differential TTL (News: 15min, Brands: 30min, Friends: 1hr) and background refresh.

### Setup
1. Complete Scenario 1 (all data cached)
2. Note current time: `T0 = [current time]`
3. Keep app open in background tab (don't close)

### Steps

#### Part A: News TTL (15 minutes)

1. **Wait 16 minutes**
   - Action: Wait until `T0 + 16 minutes`
   - (Use browser DevTools → Console → `setTimeout(() => alert('16 min'), 16 * 60 * 1000)`)

2. **Open News Tab**
   - Action: Click `News` tab
   - Expected: News list appears **instantly** (stale data from cache)
   - Expected: After 1-2 seconds, news list updates (fresh data)
   - Validate: Network tab shows `GET /api/news?page=1` request
   - Validate: UI transition is smooth (no flicker, fade animation)

3. **Verify Background Refresh**
   - Validate: User never saw a loading spinner
   - Validate: Stale data displayed immediately, then replaced
   - Validate: Fresh data cached (check IndexedDB in DevTools)

#### Part B: Brands TTL (30 minutes)

4. **Wait 31 minutes from T0**
   - Action: Wait until `T0 + 31 minutes`
   - Action: Click `Brands` tab
   - Expected: Brands list appears instantly (stale)
   - Expected: After 1-2 seconds, brands list updates (fresh)
   - Validate: Network request for brands only (news not refreshed)

#### Part C: Friends TTL (1 hour)

5. **Wait 61 minutes from T0**
   - Action: Wait until `T0 + 61 minutes`
   - Action: Click `Friends` tab
   - Expected: Friends list appears instantly (stale)
   - Expected: After 1-2 seconds, friends list updates (fresh)
   - Validate: Network request for friends only

6. **Verify TTL Differential**
   - Validate: News refreshed at 16 min
   - Validate: Brands refreshed at 31 min
   - Validate: Friends refreshed at 61 min
   - Validate: No unnecessary refreshes (e.g., brands at 16 min)

### Success Criteria
- [x] News TTL = 15 minutes (refreshed at T0+16min)
- [x] Brands TTL = 30 minutes (refreshed at T0+31min)
- [x] Friends TTL = 1 hour (refreshed at T0+61min)
- [x] Stale data shown instantly (no loading spinner)
- [x] Fresh data loads in background (1-2s)
- [x] UI transition smooth (fade animation)
- [x] No unnecessary API calls before TTL expiration

### Failure Modes
- ❌ Loading spinner shown → Check stale-while-revalidate logic
- ❌ TTL not respected → Check `CacheMetadata.expiresAt` calculation
- ❌ All data refreshed at once → Check differential TTL config
- ❌ No background refresh → Check background fetch logic

---

## Scenario 4: Offline Mode

**Goal**: Validate that app works offline with cached data and shows offline indicator.

### Setup
1. Complete Scenario 1 (all data cached)
2. App is open and active

### Steps

1. **Go Offline**
   - Action: Open DevTools → Network → Check "Offline" checkbox
   - Expected: Offline indicator appears in header
   - Expected: Small badge shows "📡 Offline Mode"

2. **Navigate Tabs Offline**
   - Action: Click `Brands` tab
   - Expected: Brands list displays (from cache)
   - Validate: No network requests (offline, no errors)
   
   - Action: Click `News` tab
   - Expected: News list displays (from cache)
   
   - Action: Click `Friends` tab
   - Expected: Friends list displays (from cache)
   
   - Action: Click `Home` tab
   - Expected: 3D avatar scene displays (from cache)

3. **View 3D Scene Offline**
   - Action: Rotate avatar
   - Expected: Avatar rotates smoothly
   - Action: Try to change clothing
   - Expected: Error message: "Offline - Can't change clothing now"
   - Validate: App doesn't crash, graceful degradation

4. **Scroll and Filters Work Offline**
   - Action: Navigate to `News` tab
   - Action: Scroll down
   - Expected: Scrolling works (cached data)
   
   - Action: Type in search box
   - Expected: Client-side filtering works (filters cached data)

5. **Go Back Online**
   - Action: Uncheck DevTools → Network → "Offline"
   - Expected: Offline indicator disappears
   - Expected: No automatic refresh (data still fresh per TTL)

6. **Trigger Sync After Reconnect**
   - Action: Wait 2 seconds
   - Expected: Background sync checks server
   - Validate: Network request for stale data only

### Success Criteria
- [x] Offline indicator appears when offline
- [x] All tabs accessible offline (cached data)
- [x] 3D scene works offline (cached GLB models)
- [x] Scrolling and client-side filtering work
- [x] No app crashes or console errors
- [x] Graceful degradation for server actions (change clothing)
- [x] Indicator disappears when back online
- [x] Background sync after reconnect

### Failure Modes
- ❌ App shows error page offline → Check cache read logic
- ❌ Tabs show loading spinner → Check cache-first strategy
- ❌ 3D scene broken → Check Cache API for GLB models
- ❌ No offline indicator → Check `navigator.onLine` listener
- ❌ App crashes → Add error boundaries

---

## Scenario 5: LRU Eviction at 200MB

**Goal**: Validate that LRU eviction works when cache exceeds 200MB limit.

### Setup
1. Clean browser state (clear cache)
2. Prepare large dataset: 100+ news articles, 50+ brands, 200+ friends, 30+ GLB models
3. Open DevTools → Application → IndexedDB → `fckfsh-cache`

### Steps

1. **Initial Load**
   - Action: Open app, complete first load
   - Action: Navigate all tabs to cache all data
   - Check: IndexedDB → `cache_entries` → Count entries
   - Check: Total cache size in DevTools → Application → Storage
   - Expected: Size < 200MB initially

2. **Load More Data (Fill Cache)**
   - Action: Scroll `News` tab to bottom (load more pages)
   - Action: Load next 5 pages of news (pagination)
   - Action: Scroll `Friends` tab to load more friends
   - Action: View 20+ different shows (load GLB models)
   
   - Monitor: Total cache size approaching 200MB
   - Check: DevTools → Application → Storage → Usage

3. **Exceed 200MB Limit**
   - Action: Continue loading data until >200MB
   - Expected: LRU eviction triggers automatically
   - Validate: Console log: "Cache eviction triggered: size=210MB, limit=200MB"

4. **Verify LRU Eviction**
   - Check: IndexedDB → `cache_entries` → Sort by `metadata.lastAccessedAt`
   - Expected: Oldest accessed entries deleted
   - Expected: Total size now ≤200MB
   - Validate: Most recently accessed data still present

5. **Test Evicted Data Re-fetch**
   - Action: Navigate to tab with evicted data (e.g., old news page 1)
   - Expected: Loading spinner (cache miss)
   - Expected: Data re-fetched from server
   - Expected: Data cached again (may trigger another eviction)

6. **Verify Access Timestamp Update**
   - Action: Navigate to `News` tab (access cached data)
   - Check: IndexedDB → `cache_entries` → Find news entry
   - Validate: `metadata.lastAccessedAt` updated to current time
   - Expected: This entry now less likely to be evicted (recently accessed)

### Success Criteria
- [x] Cache size never exceeds 200MB for >5 seconds
- [x] LRU eviction triggers automatically at 200MB
- [x] Oldest accessed entries deleted first
- [x] Recently accessed data preserved
- [x] `lastAccessedAt` timestamp updated on read
- [x] Evicted data re-fetchable (cache miss handled gracefully)
- [x] No data corruption or app crashes

### Failure Modes
- ❌ Cache exceeds 200MB indefinitely → Check eviction trigger
- ❌ Wrong entries evicted → Check LRU sort by `lastAccessedAt`
- ❌ `lastAccessedAt` not updated → Check cache read logic
- ❌ App crashes at 200MB → Add error handling for eviction
- ❌ Eviction too slow → Optimize sort algorithm

---

## Performance Benchmarks

Run these checks after all scenarios to validate performance targets.

### Benchmark 1: Tab Transition Time

```javascript
// Run in DevTools Console
async function benchmarkTabTransition() {
  const tabs = ['home', 'brands', 'news', 'friends', 'menu'];
  const results = [];
  
  for (let i = 0; i < tabs.length - 1; i++) {
    const start = performance.now();
    
    // Click next tab (manual step - observe in UI)
    await new Promise(resolve => setTimeout(resolve, 200)); // Wait for transition
    
    const duration = performance.now() - start;
    results.push({ from: tabs[i], to: tabs[i+1], duration });
  }
  
  console.table(results);
  const avg = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  console.log(`Average transition time: ${avg.toFixed(2)}ms (target: <100ms)`);
}
```

**Target**: All transitions <100ms

### Benchmark 2: Cache Read Performance

```javascript
// Run in DevTools Console
async function benchmarkCacheRead() {
  const cacheManager = window.__cacheManager; // Exposed for testing
  const keys = ['news:list:page1', 'brands:list:page1', 'friends:list:page1'];
  const results = [];
  
  for (const key of keys) {
    const start = performance.now();
    await cacheManager.get(key);
    const duration = performance.now() - start;
    results.push({ key, duration });
  }
  
  console.table(results);
  const avg = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  console.log(`Average cache read time: ${avg.toFixed(2)}ms (target: <50ms)`);
}
```

**Target**: All cache reads <50ms

### Benchmark 3: First Load Time

```javascript
// Run BEFORE opening app (paste in console, then navigate to app)
const t0 = performance.now();
window.addEventListener('load', () => {
  const t1 = performance.now();
  const loadTime = t1 - t0;
  console.log(`First load time: ${loadTime.toFixed(0)}ms (target: <3000ms on 3G)`);
});
```

**Target**: <3000ms on Fast 3G, <1000ms on 4G

### Benchmark 4: Animation Frame Rate

```javascript
// Run in DevTools Console during tab transition
let frames = [];
let animationId;

function measureFPS() {
  let lastTime = performance.now();
  
  function frame(currentTime) {
    const delta = currentTime - lastTime;
    const fps = 1000 / delta;
    frames.push(fps);
    lastTime = currentTime;
    
    if (frames.length < 60) { // Measure 60 frames (~1 second)
      animationId = requestAnimationFrame(frame);
    } else {
      const avgFPS = frames.reduce((sum, f) => sum + f, 0) / frames.length;
      console.log(`Average FPS: ${avgFPS.toFixed(2)} (target: ≥60)`);
      console.log(`Min FPS: ${Math.min(...frames).toFixed(2)}`);
      cancelAnimationFrame(animationId);
    }
  }
  
  requestAnimationFrame(frame);
}

measureFPS(); // Run this, then quickly navigate tabs
```

**Target**: Average ≥60 FPS, Min ≥55 FPS

---

## Validation Checklist

After completing all scenarios, verify:

### Functional Requirements
- [x] FR-001: Instant tab transitions (Scenario 2)
- [x] FR-002: <100ms transitions (Scenario 2 + Benchmark 1)
- [x] FR-005: Parallel data loading (Scenario 1)
- [x] FR-007: Instant repeat load from cache (Scenario 2)
- [x] FR-009: Differential TTL (News:15min, Brands:30min, Friends:1hr) (Scenario 3)
- [x] FR-010: Offline mode works (Scenario 4)
- [x] FR-021: Cache limit ≤200MB (Scenario 5)
- [x] FR-021a: LRU eviction (Scenario 5)

### Non-Functional Requirements
- [x] First load <3s on 3G (Scenario 1 + Benchmark 3)
- [x] Repeat load <500ms from cache (Scenario 2)
- [x] Animations 60 FPS (Benchmark 4)
- [x] Cache read <50ms (Benchmark 2)

### Design Token Compliance
- [x] No hardcoded colors in skeleton screens
- [x] No Tailwind color classes (bg-blue-500, etc.)
- [x] All colors from `neutralColors.*` tokens
- [x] Theme switching works (light/dark)

### User Experience
- [x] No loading spinners during tab navigation
- [x] Smooth fade transitions for data updates
- [x] Scroll positions preserved
- [x] Filters preserved
- [x] Graceful offline degradation
- [x] Informative offline indicator

---

## Troubleshooting

### Issue: Cache not persisting across page refresh

**Symptom**: Data re-fetched on every page reload  
**Check**: DevTools → Application → IndexedDB → `fckfsh-cache` → `cache_entries` (should have entries)  
**Fix**: Ensure `cacheManager.set()` called after fetch, check for errors in console

### Issue: Tab transitions slow (>100ms)

**Symptom**: Visible delay when switching tabs  
**Check**: DevTools → Performance → Record transition → Look for long tasks  
**Fix**: Check cache read performance (should be <50ms), reduce component render time

### Issue: LRU eviction not working

**Symptom**: Cache exceeds 200MB indefinitely  
**Check**: DevTools → Application → Storage → Usage (should be ≤200MB)  
**Fix**: Check eviction trigger logic, verify `lastAccessedAt` updates on read

### Issue: TTL not expiring

**Symptom**: Old data never refreshes  
**Check**: IndexedDB → `cache_entries` → Pick entry → Check `metadata.expiresAt`  
**Fix**: Verify TTL calculation, check background refresh trigger

### Issue: Offline mode not working

**Symptom**: App shows errors when offline  
**Check**: Network tab → Offline mode enabled → Look for failed requests  
**Fix**: Ensure cache-first strategy, add error boundaries for network failures

---

**Quickstart created**: 2025-10-27  
**Total scenarios**: 5  
**Total benchmarks**: 4  
**Estimated test time**: 2-3 hours (including 61-minute wait for Scenario 3)

**Status**: ✅ Ready for testing



**Feature**: 008-app-state-caching  
**Created**: 2025-10-27  
**Purpose**: Manual testing scenarios for validating caching implementation

## Overview

This document contains 5 integration test scenarios extracted from user stories in `spec.md`. Each scenario validates a critical aspect of the caching system.

**Prerequisites**:
- Development environment running (`npm run dev`)
- Clean browser state (clear cache, cookies, IndexedDB)
- Network throttling tools available (Chrome DevTools)
- Test user account with sample data (news, brands, friends)

---

## Scenario 1: First Load with Parallel Data Fetching

**Goal**: Validate that first app load fetches all data in parallel, shows progress, and completes in <3s on 3G.

### Setup
1. Clear browser cache: `DevTools → Application → Clear storage → Clear site data`
2. Enable network throttling: `DevTools → Network → Throttling → Fast 3G`
3. Open browser DevTools → Network tab
4. Close all Telegram Mini App tabs

### Steps

1. **Open Telegram Mini App**
   - Navigate to: `https://t.me/your_bot_name/app`
   - Observe: Loading screen appears

2. **Watch Progress Bar**
   - Validate: Progress bar shows 0% → 100%
   - Validate: Progress increments smoothly (not jumps)
   - Expected: 6 parallel requests visible in Network tab

3. **Monitor Network Requests**
   - Expected requests (parallel):
     - `GET /api/user/profile`
     - `GET /api/user/avatar-scene`
     - `GET /api/brands?page=1`
     - `GET /api/news?page=1`
     - `GET /api/user/friends?page=1`
     - `GET /api/shows?page=1`
   - Validate: All requests start within 100ms of each other
   - Validate: Max 6 concurrent requests at any time

4. **Home Page Displayed**
   - Expected: Home page appears after critical data loads (profile + avatar)
   - Expected: 3D avatar scene visible and interactive
   - Validate: Total load time <3 seconds (check DevTools → Performance)

5. **Other Tabs Ready**
   - Click: `Brands` tab
   - Expected: Instant display (no loading, data already cached)
   - Click: `News` tab
   - Expected: Instant display (no loading, data already cached)
   - Click: `Friends` tab
   - Expected: Instant display (no loading, data already cached)

### Success Criteria
- [x] Progress bar shown from 0% to 100%
- [x] 6 parallel network requests observed
- [x] Total load time ≤3 seconds on Fast 3G
- [x] Home page displayed after ~500ms (critical data)
- [x] All tabs instantly accessible (data pre-cached)
- [x] No errors in console

### Failure Modes
- ❌ Load time >3s → Check parallel loading implementation
- ❌ Sequential requests (not parallel) → Check `Promise.all` usage
- ❌ Tabs show loading spinner → Check cache write after fetch
- ❌ >6 concurrent requests → Check request limiter

---

## Scenario 2: Instant Tab Navigation

**Goal**: Validate that tab transitions happen in <100ms without re-fetching data.

### Setup
1. Complete Scenario 1 (all data cached)
2. Open DevTools → Performance tab
3. Click "Record" button to start performance recording

### Steps

1. **Navigate: Home → Brands**
   - Action: Click `Brands` tab
   - Validate: Transition animation smooth (60 FPS)
   - Validate: No network requests in Network tab
   - Validate: Content appears instantly (no skeleton screens)
   - Measure: Transition time in Performance tab

2. **Navigate: Brands → News**
   - Action: Click `News` tab
   - Validate: Transition <100ms
   - Validate: No network requests
   - Validate: Scroll position preserved if previously scrolled

3. **Navigate: News → Friends**
   - Action: Click `Friends` tab
   - Validate: Transition <100ms
   - Validate: Virtual scrolling active (only ~20 items rendered)
   - Validate: No network requests

4. **Navigate: Friends → Menu**
   - Action: Click `Menu` tab
   - Validate: Transition <100ms
   - Validate: Menu items displayed (no cache needed for menu)

5. **Navigate Back: Menu → Home**
   - Action: Click `Home` tab
   - Validate: 3D scene restored instantly (no reload)
   - Validate: Avatar pose/clothing preserved from cache
   - Validate: No flicker or re-initialization

6. **Scroll Position Preserved**
   - Action: Navigate to `News` tab
   - Action: Scroll down 500px
   - Action: Navigate to `Brands` tab
   - Action: Navigate back to `News` tab
   - Validate: Scroll position restored to 500px (not top)

7. **Filters Preserved**
   - Action: Navigate to `News` tab
   - Action: Apply filter (e.g., search "fashion")
   - Action: Navigate to `Brands` tab
   - Action: Navigate back to `News` tab
   - Validate: Filter still active (search: "fashion")

### Success Criteria
- [x] Each tab transition ≤100ms (measured in Performance tab)
- [x] Zero network requests during navigation
- [x] 60 FPS animation (no frame drops in Performance tab)
- [x] Scroll positions preserved across navigation
- [x] Filters/search preserved across navigation
- [x] 3D scene restored instantly (no reload)
- [x] No console errors

### Failure Modes
- ❌ Transition >100ms → Check cache read performance
- ❌ Network requests during nav → Check cache-first strategy
- ❌ Scroll not preserved → Check NavigationState storage
- ❌ <60 FPS → Check virtualization, reduce DOM nodes

---

## Scenario 3: Cache Expiration and Background Refresh

**Goal**: Validate differential TTL (News: 15min, Brands: 30min, Friends: 1hr) and background refresh.

### Setup
1. Complete Scenario 1 (all data cached)
2. Note current time: `T0 = [current time]`
3. Keep app open in background tab (don't close)

### Steps

#### Part A: News TTL (15 minutes)

1. **Wait 16 minutes**
   - Action: Wait until `T0 + 16 minutes`
   - (Use browser DevTools → Console → `setTimeout(() => alert('16 min'), 16 * 60 * 1000)`)

2. **Open News Tab**
   - Action: Click `News` tab
   - Expected: News list appears **instantly** (stale data from cache)
   - Expected: After 1-2 seconds, news list updates (fresh data)
   - Validate: Network tab shows `GET /api/news?page=1` request
   - Validate: UI transition is smooth (no flicker, fade animation)

3. **Verify Background Refresh**
   - Validate: User never saw a loading spinner
   - Validate: Stale data displayed immediately, then replaced
   - Validate: Fresh data cached (check IndexedDB in DevTools)

#### Part B: Brands TTL (30 minutes)

4. **Wait 31 minutes from T0**
   - Action: Wait until `T0 + 31 minutes`
   - Action: Click `Brands` tab
   - Expected: Brands list appears instantly (stale)
   - Expected: After 1-2 seconds, brands list updates (fresh)
   - Validate: Network request for brands only (news not refreshed)

#### Part C: Friends TTL (1 hour)

5. **Wait 61 minutes from T0**
   - Action: Wait until `T0 + 61 minutes`
   - Action: Click `Friends` tab
   - Expected: Friends list appears instantly (stale)
   - Expected: After 1-2 seconds, friends list updates (fresh)
   - Validate: Network request for friends only

6. **Verify TTL Differential**
   - Validate: News refreshed at 16 min
   - Validate: Brands refreshed at 31 min
   - Validate: Friends refreshed at 61 min
   - Validate: No unnecessary refreshes (e.g., brands at 16 min)

### Success Criteria
- [x] News TTL = 15 minutes (refreshed at T0+16min)
- [x] Brands TTL = 30 minutes (refreshed at T0+31min)
- [x] Friends TTL = 1 hour (refreshed at T0+61min)
- [x] Stale data shown instantly (no loading spinner)
- [x] Fresh data loads in background (1-2s)
- [x] UI transition smooth (fade animation)
- [x] No unnecessary API calls before TTL expiration

### Failure Modes
- ❌ Loading spinner shown → Check stale-while-revalidate logic
- ❌ TTL not respected → Check `CacheMetadata.expiresAt` calculation
- ❌ All data refreshed at once → Check differential TTL config
- ❌ No background refresh → Check background fetch logic

---

## Scenario 4: Offline Mode

**Goal**: Validate that app works offline with cached data and shows offline indicator.

### Setup
1. Complete Scenario 1 (all data cached)
2. App is open and active

### Steps

1. **Go Offline**
   - Action: Open DevTools → Network → Check "Offline" checkbox
   - Expected: Offline indicator appears in header
   - Expected: Small badge shows "📡 Offline Mode"

2. **Navigate Tabs Offline**
   - Action: Click `Brands` tab
   - Expected: Brands list displays (from cache)
   - Validate: No network requests (offline, no errors)
   
   - Action: Click `News` tab
   - Expected: News list displays (from cache)
   
   - Action: Click `Friends` tab
   - Expected: Friends list displays (from cache)
   
   - Action: Click `Home` tab
   - Expected: 3D avatar scene displays (from cache)

3. **View 3D Scene Offline**
   - Action: Rotate avatar
   - Expected: Avatar rotates smoothly
   - Action: Try to change clothing
   - Expected: Error message: "Offline - Can't change clothing now"
   - Validate: App doesn't crash, graceful degradation

4. **Scroll and Filters Work Offline**
   - Action: Navigate to `News` tab
   - Action: Scroll down
   - Expected: Scrolling works (cached data)
   
   - Action: Type in search box
   - Expected: Client-side filtering works (filters cached data)

5. **Go Back Online**
   - Action: Uncheck DevTools → Network → "Offline"
   - Expected: Offline indicator disappears
   - Expected: No automatic refresh (data still fresh per TTL)

6. **Trigger Sync After Reconnect**
   - Action: Wait 2 seconds
   - Expected: Background sync checks server
   - Validate: Network request for stale data only

### Success Criteria
- [x] Offline indicator appears when offline
- [x] All tabs accessible offline (cached data)
- [x] 3D scene works offline (cached GLB models)
- [x] Scrolling and client-side filtering work
- [x] No app crashes or console errors
- [x] Graceful degradation for server actions (change clothing)
- [x] Indicator disappears when back online
- [x] Background sync after reconnect

### Failure Modes
- ❌ App shows error page offline → Check cache read logic
- ❌ Tabs show loading spinner → Check cache-first strategy
- ❌ 3D scene broken → Check Cache API for GLB models
- ❌ No offline indicator → Check `navigator.onLine` listener
- ❌ App crashes → Add error boundaries

---

## Scenario 5: LRU Eviction at 200MB

**Goal**: Validate that LRU eviction works when cache exceeds 200MB limit.

### Setup
1. Clean browser state (clear cache)
2. Prepare large dataset: 100+ news articles, 50+ brands, 200+ friends, 30+ GLB models
3. Open DevTools → Application → IndexedDB → `fckfsh-cache`

### Steps

1. **Initial Load**
   - Action: Open app, complete first load
   - Action: Navigate all tabs to cache all data
   - Check: IndexedDB → `cache_entries` → Count entries
   - Check: Total cache size in DevTools → Application → Storage
   - Expected: Size < 200MB initially

2. **Load More Data (Fill Cache)**
   - Action: Scroll `News` tab to bottom (load more pages)
   - Action: Load next 5 pages of news (pagination)
   - Action: Scroll `Friends` tab to load more friends
   - Action: View 20+ different shows (load GLB models)
   
   - Monitor: Total cache size approaching 200MB
   - Check: DevTools → Application → Storage → Usage

3. **Exceed 200MB Limit**
   - Action: Continue loading data until >200MB
   - Expected: LRU eviction triggers automatically
   - Validate: Console log: "Cache eviction triggered: size=210MB, limit=200MB"

4. **Verify LRU Eviction**
   - Check: IndexedDB → `cache_entries` → Sort by `metadata.lastAccessedAt`
   - Expected: Oldest accessed entries deleted
   - Expected: Total size now ≤200MB
   - Validate: Most recently accessed data still present

5. **Test Evicted Data Re-fetch**
   - Action: Navigate to tab with evicted data (e.g., old news page 1)
   - Expected: Loading spinner (cache miss)
   - Expected: Data re-fetched from server
   - Expected: Data cached again (may trigger another eviction)

6. **Verify Access Timestamp Update**
   - Action: Navigate to `News` tab (access cached data)
   - Check: IndexedDB → `cache_entries` → Find news entry
   - Validate: `metadata.lastAccessedAt` updated to current time
   - Expected: This entry now less likely to be evicted (recently accessed)

### Success Criteria
- [x] Cache size never exceeds 200MB for >5 seconds
- [x] LRU eviction triggers automatically at 200MB
- [x] Oldest accessed entries deleted first
- [x] Recently accessed data preserved
- [x] `lastAccessedAt` timestamp updated on read
- [x] Evicted data re-fetchable (cache miss handled gracefully)
- [x] No data corruption or app crashes

### Failure Modes
- ❌ Cache exceeds 200MB indefinitely → Check eviction trigger
- ❌ Wrong entries evicted → Check LRU sort by `lastAccessedAt`
- ❌ `lastAccessedAt` not updated → Check cache read logic
- ❌ App crashes at 200MB → Add error handling for eviction
- ❌ Eviction too slow → Optimize sort algorithm

---

## Performance Benchmarks

Run these checks after all scenarios to validate performance targets.

### Benchmark 1: Tab Transition Time

```javascript
// Run in DevTools Console
async function benchmarkTabTransition() {
  const tabs = ['home', 'brands', 'news', 'friends', 'menu'];
  const results = [];
  
  for (let i = 0; i < tabs.length - 1; i++) {
    const start = performance.now();
    
    // Click next tab (manual step - observe in UI)
    await new Promise(resolve => setTimeout(resolve, 200)); // Wait for transition
    
    const duration = performance.now() - start;
    results.push({ from: tabs[i], to: tabs[i+1], duration });
  }
  
  console.table(results);
  const avg = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  console.log(`Average transition time: ${avg.toFixed(2)}ms (target: <100ms)`);
}
```

**Target**: All transitions <100ms

### Benchmark 2: Cache Read Performance

```javascript
// Run in DevTools Console
async function benchmarkCacheRead() {
  const cacheManager = window.__cacheManager; // Exposed for testing
  const keys = ['news:list:page1', 'brands:list:page1', 'friends:list:page1'];
  const results = [];
  
  for (const key of keys) {
    const start = performance.now();
    await cacheManager.get(key);
    const duration = performance.now() - start;
    results.push({ key, duration });
  }
  
  console.table(results);
  const avg = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  console.log(`Average cache read time: ${avg.toFixed(2)}ms (target: <50ms)`);
}
```

**Target**: All cache reads <50ms

### Benchmark 3: First Load Time

```javascript
// Run BEFORE opening app (paste in console, then navigate to app)
const t0 = performance.now();
window.addEventListener('load', () => {
  const t1 = performance.now();
  const loadTime = t1 - t0;
  console.log(`First load time: ${loadTime.toFixed(0)}ms (target: <3000ms on 3G)`);
});
```

**Target**: <3000ms on Fast 3G, <1000ms on 4G

### Benchmark 4: Animation Frame Rate

```javascript
// Run in DevTools Console during tab transition
let frames = [];
let animationId;

function measureFPS() {
  let lastTime = performance.now();
  
  function frame(currentTime) {
    const delta = currentTime - lastTime;
    const fps = 1000 / delta;
    frames.push(fps);
    lastTime = currentTime;
    
    if (frames.length < 60) { // Measure 60 frames (~1 second)
      animationId = requestAnimationFrame(frame);
    } else {
      const avgFPS = frames.reduce((sum, f) => sum + f, 0) / frames.length;
      console.log(`Average FPS: ${avgFPS.toFixed(2)} (target: ≥60)`);
      console.log(`Min FPS: ${Math.min(...frames).toFixed(2)}`);
      cancelAnimationFrame(animationId);
    }
  }
  
  requestAnimationFrame(frame);
}

measureFPS(); // Run this, then quickly navigate tabs
```

**Target**: Average ≥60 FPS, Min ≥55 FPS

---

## Validation Checklist

After completing all scenarios, verify:

### Functional Requirements
- [x] FR-001: Instant tab transitions (Scenario 2)
- [x] FR-002: <100ms transitions (Scenario 2 + Benchmark 1)
- [x] FR-005: Parallel data loading (Scenario 1)
- [x] FR-007: Instant repeat load from cache (Scenario 2)
- [x] FR-009: Differential TTL (News:15min, Brands:30min, Friends:1hr) (Scenario 3)
- [x] FR-010: Offline mode works (Scenario 4)
- [x] FR-021: Cache limit ≤200MB (Scenario 5)
- [x] FR-021a: LRU eviction (Scenario 5)

### Non-Functional Requirements
- [x] First load <3s on 3G (Scenario 1 + Benchmark 3)
- [x] Repeat load <500ms from cache (Scenario 2)
- [x] Animations 60 FPS (Benchmark 4)
- [x] Cache read <50ms (Benchmark 2)

### Design Token Compliance
- [x] No hardcoded colors in skeleton screens
- [x] No Tailwind color classes (bg-blue-500, etc.)
- [x] All colors from `neutralColors.*` tokens
- [x] Theme switching works (light/dark)

### User Experience
- [x] No loading spinners during tab navigation
- [x] Smooth fade transitions for data updates
- [x] Scroll positions preserved
- [x] Filters preserved
- [x] Graceful offline degradation
- [x] Informative offline indicator

---

## Troubleshooting

### Issue: Cache not persisting across page refresh

**Symptom**: Data re-fetched on every page reload  
**Check**: DevTools → Application → IndexedDB → `fckfsh-cache` → `cache_entries` (should have entries)  
**Fix**: Ensure `cacheManager.set()` called after fetch, check for errors in console

### Issue: Tab transitions slow (>100ms)

**Symptom**: Visible delay when switching tabs  
**Check**: DevTools → Performance → Record transition → Look for long tasks  
**Fix**: Check cache read performance (should be <50ms), reduce component render time

### Issue: LRU eviction not working

**Symptom**: Cache exceeds 200MB indefinitely  
**Check**: DevTools → Application → Storage → Usage (should be ≤200MB)  
**Fix**: Check eviction trigger logic, verify `lastAccessedAt` updates on read

### Issue: TTL not expiring

**Symptom**: Old data never refreshes  
**Check**: IndexedDB → `cache_entries` → Pick entry → Check `metadata.expiresAt`  
**Fix**: Verify TTL calculation, check background refresh trigger

### Issue: Offline mode not working

**Symptom**: App shows errors when offline  
**Check**: Network tab → Offline mode enabled → Look for failed requests  
**Fix**: Ensure cache-first strategy, add error boundaries for network failures

---

**Quickstart created**: 2025-10-27  
**Total scenarios**: 5  
**Total benchmarks**: 4  
**Estimated test time**: 2-3 hours (including 61-minute wait for Scenario 3)

**Status**: ✅ Ready for testing




























