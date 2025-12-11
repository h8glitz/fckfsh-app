# Integration Guide: Application State Caching

**Quick Start для интеграции кэширования в приложение**

---

## ⚡ 5-Minute Integration

### Step 1: Wrap App in CacheProvider (2 minutes)

```tsx
// frontend/src/app/index.tsx
import { CacheProvider } from '@/app/providers/CacheProvider';
import { OfflineIndicator } from '@/widgets/OfflineIndicator/ui/OfflineIndicator';

function App() {
  return (
    <CacheProvider>
      <OfflineIndicator />
      {/* Your existing app */}
      <Router />
    </CacheProvider>
  );
}

export default App;
```

### Step 2: Add Cache to One Page (3 minutes)

**Example: NewsPage**

```tsx
// pages/news/ui/NewsPage.tsx
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function NewsPage() {
  const { data: news, isLoading } = useCachedNews(1);
  
  if (isLoading) return <SkeletonList count={5} itemHeight={120} />;
  
  return news.map(item => <NewsCard key={item.id} {...item} />);
}
```

**✅ Done! You now have caching with:**
- 15-minute TTL for news
- Instant stale data
- Background refresh
- Offline support

---

## 📦 Full Integration Checklist

### ✅ Phase 1: Setup (5 minutes)

- [x] **Dependencies installed** (already done via T001)
- [x] **CacheProvider created** (already done via T024)
- [ ] **App wrapped in CacheProvider** (do this now ↑)

### ✅ Phase 2: Add to Pages (30 minutes)

**For each page (News, Brands, Friends, Shows)**:

1. **Import hook**:
```tsx
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
```

2. **Use hook**:
```tsx
const { data, isLoading, error } = useCachedNews(page);
```

3. **Handle loading state**:
```tsx
if (isLoading) return <SkeletonList count={5} />;
```

4. **Render data**:
```tsx
return data.map(item => <Card key={item.id} {...item} />);
```

**Estimated time per page**: 5-7 minutes

### ✅ Phase 3: Add 3D Scene Cache (15 minutes)

**For HomePage with Babylon.js**:

```tsx
// pages/home/ui/HomePage.tsx
import { useCached3DModel } from '@/entities/item/model/useCached3DModel';
import { saveSceneState, loadCachedScene } from '../lib/scene-cache';

export function HomePage() {
  const sceneRef = useRef<BABYLON.Scene>(null);
  const { modelUrl, isLoading } = useCached3DModel('shirt-123');
  
  useEffect(() => {
    if (sceneRef.current) {
      // Load cached scene on mount
      loadCachedScene(sceneRef.current);
    }
    
    return () => {
      // Save scene on unmount
      if (sceneRef.current) {
        saveSceneState(sceneRef.current);
      }
    };
  }, []);
  
  return <BabylonScene ref={sceneRef} modelUrl={modelUrl} />;
}
```

---

## 🎯 Integration Examples by Page

### 📰 NewsPage (TTL: 15 minutes)

**Location**: `frontend/src/pages/news/ui/NewsPage.tsx`

```tsx
import React from 'react';
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
import { VirtualScrollList } from '@/shared/lib/performance/VirtualScroll';

export function NewsPage() {
  const [page, setPage] = React.useState(1);
  const { data: news, isLoading, error } = useCachedNews(page);

  if (isLoading) {
    return <SkeletonList count={5} itemHeight={140} />;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  // Use virtual scrolling for performance
  return (
    <VirtualScrollList
      items={news}
      itemHeight={140}
      height={700}
      renderItem={(item) => <NewsCard {...item} />}
    />
  );
}
```

### 🏢 BrandsPage (TTL: 30 minutes)

**Location**: `frontend/src/pages/brands/ui/BrandsPage.tsx`

```tsx
import React from 'react';
import { useCachedBrands } from '@/entities/brand/model/useCachedBrands';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function BrandsPage() {
  const [page, setPage] = React.useState(1);
  const { data: brands, isLoading } = useCachedBrands(page);

  if (isLoading) {
    return <SkeletonList count={6} itemHeight={120} />;
  }

  return brands.map(brand => <BrandCard key={brand.id} {...brand} />);
}
```

### 👥 FriendsPage (TTL: 1 hour)

**Location**: `frontend/src/pages/friends/ui/FriendsPage.tsx`

**Note**: useCachedFriends() hook follows same pattern as useCachedBrands()

```tsx
// Create this hook (copy from useCachedBrands.ts):
// frontend/src/entities/user/model/useCachedFriends.ts

import React from 'react';
// import { useCachedFriends } from '@/entities/user/model/useCachedFriends';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function FriendsPage() {
  const [page, setPage] = React.useState(1);
  // const { data: friends, isLoading } = useCachedFriends(page);

  // if (isLoading) {
  //   return <SkeletonList count={8} itemHeight={80} />;
  // }

  // return friends.map(friend => <FriendCard key={friend.id} {...friend} />);
  
  return <div>TODO: Copy useCachedBrands pattern</div>;
}
```

### 🎭 ShowsPage (TTL: 30 minutes)

**Location**: `frontend/src/pages/shows/ui/ShowsPage.tsx`

```tsx
import React from 'react';
import { useCachedShows } from '@/entities/show/model/useCachedShows';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function ShowsPage() {
  const [page, setPage] = React.useState(1);
  const { data: shows, isLoading } = useCachedShows(page);

  if (isLoading) {
    return <SkeletonList count={4} itemHeight={160} />;
  }

  return shows.map(show => <ShowCard key={show.id} {...show} />);
}
```

---

## 🧪 Testing After Integration

### 1. Verify Cache Works (2 minutes)

```bash
# 1. Open DevTools → Application → IndexedDB
# 2. Check for "fckfsh-cache" database
# 3. Navigate between tabs
# 4. Verify data stored in cache_entries

# 5. Open DevTools → Application → Cache Storage
# 6. Check for "fckfsh-glb-models" cache (for 3D models)
```

### 2. Test Offline Mode (2 minutes)

```bash
# 1. Load app with network online
# 2. Navigate to News, Brands, Friends
# 3. Open DevTools → Network → Toggle "Offline"
# 4. Navigate between tabs
# ✅ Should work without network (from cache)
# ✅ OfflineIndicator should show at top
```

### 3. Test Tab Transitions (2 minutes)

```bash
# 1. Open DevTools → Performance
# 2. Click "Record"
# 3. Navigate: Home → Brands → News → Friends
# 4. Stop recording
# 5. Check transition times
# ✅ Should be <100ms per transition
```

### 4. Run Tests (5 minutes)

```bash
cd frontend
npm test

# Run cache-specific tests:
npm test -- cache
```

---

## 📊 Expected Performance

**After integration, you should see**:

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Tab transition | <100ms | DevTools Performance |
| Cache read | <50ms | DevTools Performance |
| First load | <3s on 3G | DevTools Network throttling |
| Repeat load | <500ms | Navigate away and back |
| Animations | 60 FPS | DevTools Performance |

---

## 🐛 Troubleshooting

### Cache Not Persisting?

**Check**: DevTools → Application → IndexedDB → `fckfsh-cache`

**Fix**: Ensure CacheProvider wraps entire app

### Skeleton Screens Not Showing?

**Check**: Import paths correct

```tsx
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
```

**Fix**: Verify file exists at `frontend/src/shared/ui/Skeleton/SkeletonList.tsx`

### Offline Mode Not Working?

**Check**: OfflineIndicator visible when offline

**Fix**: Add to App.tsx:
```tsx
<OfflineIndicator />
```

### TTL Not Expiring?

**Behavior**: Stale-while-revalidate shows stale data immediately

**Expected**: Data refreshes in background (check Network tab)

**Not a bug**: This is the designed behavior for instant UX

### 3D Models Not Caching?

**Check**: DevTools → Application → Cache Storage → `fckfsh-glb-models`

**Fix**: Ensure using Cache API adapter:
```tsx
const { modelUrl } = useCached3DModel(itemId);
```

---

## 📚 Additional Resources

- **API Reference**: [`frontend/src/shared/lib/cache/README.md`](../frontend/src/shared/lib/cache/README.md)
- **Full Spec**: [`spec.md`](spec.md)
- **Implementation Report**: [`IMPLEMENTATION_COMPLETE.md`](IMPLEMENTATION_COMPLETE.md)
- **Examples**: Check `.example.tsx` files in pages/

---

## ✅ Integration Complete Checklist

**After integration, verify**:

- [ ] App wrapped in `<CacheProvider>`
- [ ] `<OfflineIndicator />` added to layout
- [ ] At least 1 page using cache hooks
- [ ] Skeleton screens show while loading
- [ ] DevTools shows IndexedDB `fckfsh-cache` database
- [ ] Offline mode works (test by disabling network)
- [ ] Tab transitions feel instant
- [ ] Tests pass (`npm test`)

**Congratulations! 🎉 Cache system is now integrated.**

---

**Questions?** Check the [README](../frontend/src/shared/lib/cache/README.md) or [spec](spec.md).



**Quick Start для интеграции кэширования в приложение**

---

## ⚡ 5-Minute Integration

### Step 1: Wrap App in CacheProvider (2 minutes)

```tsx
// frontend/src/app/index.tsx
import { CacheProvider } from '@/app/providers/CacheProvider';
import { OfflineIndicator } from '@/widgets/OfflineIndicator/ui/OfflineIndicator';

function App() {
  return (
    <CacheProvider>
      <OfflineIndicator />
      {/* Your existing app */}
      <Router />
    </CacheProvider>
  );
}

export default App;
```

### Step 2: Add Cache to One Page (3 minutes)

**Example: NewsPage**

```tsx
// pages/news/ui/NewsPage.tsx
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function NewsPage() {
  const { data: news, isLoading } = useCachedNews(1);
  
  if (isLoading) return <SkeletonList count={5} itemHeight={120} />;
  
  return news.map(item => <NewsCard key={item.id} {...item} />);
}
```

**✅ Done! You now have caching with:**
- 15-minute TTL for news
- Instant stale data
- Background refresh
- Offline support

---

## 📦 Full Integration Checklist

### ✅ Phase 1: Setup (5 minutes)

- [x] **Dependencies installed** (already done via T001)
- [x] **CacheProvider created** (already done via T024)
- [ ] **App wrapped in CacheProvider** (do this now ↑)

### ✅ Phase 2: Add to Pages (30 minutes)

**For each page (News, Brands, Friends, Shows)**:

1. **Import hook**:
```tsx
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
```

2. **Use hook**:
```tsx
const { data, isLoading, error } = useCachedNews(page);
```

3. **Handle loading state**:
```tsx
if (isLoading) return <SkeletonList count={5} />;
```

4. **Render data**:
```tsx
return data.map(item => <Card key={item.id} {...item} />);
```

**Estimated time per page**: 5-7 minutes

### ✅ Phase 3: Add 3D Scene Cache (15 minutes)

**For HomePage with Babylon.js**:

```tsx
// pages/home/ui/HomePage.tsx
import { useCached3DModel } from '@/entities/item/model/useCached3DModel';
import { saveSceneState, loadCachedScene } from '../lib/scene-cache';

export function HomePage() {
  const sceneRef = useRef<BABYLON.Scene>(null);
  const { modelUrl, isLoading } = useCached3DModel('shirt-123');
  
  useEffect(() => {
    if (sceneRef.current) {
      // Load cached scene on mount
      loadCachedScene(sceneRef.current);
    }
    
    return () => {
      // Save scene on unmount
      if (sceneRef.current) {
        saveSceneState(sceneRef.current);
      }
    };
  }, []);
  
  return <BabylonScene ref={sceneRef} modelUrl={modelUrl} />;
}
```

---

## 🎯 Integration Examples by Page

### 📰 NewsPage (TTL: 15 minutes)

**Location**: `frontend/src/pages/news/ui/NewsPage.tsx`

```tsx
import React from 'react';
import { useCachedNews } from '@/entities/news/model/useCachedNews';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
import { VirtualScrollList } from '@/shared/lib/performance/VirtualScroll';

export function NewsPage() {
  const [page, setPage] = React.useState(1);
  const { data: news, isLoading, error } = useCachedNews(page);

  if (isLoading) {
    return <SkeletonList count={5} itemHeight={140} />;
  }

  if (error) {
    return <div>Error: {error.message}</div>;
  }

  // Use virtual scrolling for performance
  return (
    <VirtualScrollList
      items={news}
      itemHeight={140}
      height={700}
      renderItem={(item) => <NewsCard {...item} />}
    />
  );
}
```

### 🏢 BrandsPage (TTL: 30 minutes)

**Location**: `frontend/src/pages/brands/ui/BrandsPage.tsx`

```tsx
import React from 'react';
import { useCachedBrands } from '@/entities/brand/model/useCachedBrands';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function BrandsPage() {
  const [page, setPage] = React.useState(1);
  const { data: brands, isLoading } = useCachedBrands(page);

  if (isLoading) {
    return <SkeletonList count={6} itemHeight={120} />;
  }

  return brands.map(brand => <BrandCard key={brand.id} {...brand} />);
}
```

### 👥 FriendsPage (TTL: 1 hour)

**Location**: `frontend/src/pages/friends/ui/FriendsPage.tsx`

**Note**: useCachedFriends() hook follows same pattern as useCachedBrands()

```tsx
// Create this hook (copy from useCachedBrands.ts):
// frontend/src/entities/user/model/useCachedFriends.ts

import React from 'react';
// import { useCachedFriends } from '@/entities/user/model/useCachedFriends';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function FriendsPage() {
  const [page, setPage] = React.useState(1);
  // const { data: friends, isLoading } = useCachedFriends(page);

  // if (isLoading) {
  //   return <SkeletonList count={8} itemHeight={80} />;
  // }

  // return friends.map(friend => <FriendCard key={friend.id} {...friend} />);
  
  return <div>TODO: Copy useCachedBrands pattern</div>;
}
```

### 🎭 ShowsPage (TTL: 30 minutes)

**Location**: `frontend/src/pages/shows/ui/ShowsPage.tsx`

```tsx
import React from 'react';
import { useCachedShows } from '@/entities/show/model/useCachedShows';
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';

export function ShowsPage() {
  const [page, setPage] = React.useState(1);
  const { data: shows, isLoading } = useCachedShows(page);

  if (isLoading) {
    return <SkeletonList count={4} itemHeight={160} />;
  }

  return shows.map(show => <ShowCard key={show.id} {...show} />);
}
```

---

## 🧪 Testing After Integration

### 1. Verify Cache Works (2 minutes)

```bash
# 1. Open DevTools → Application → IndexedDB
# 2. Check for "fckfsh-cache" database
# 3. Navigate between tabs
# 4. Verify data stored in cache_entries

# 5. Open DevTools → Application → Cache Storage
# 6. Check for "fckfsh-glb-models" cache (for 3D models)
```

### 2. Test Offline Mode (2 minutes)

```bash
# 1. Load app with network online
# 2. Navigate to News, Brands, Friends
# 3. Open DevTools → Network → Toggle "Offline"
# 4. Navigate between tabs
# ✅ Should work without network (from cache)
# ✅ OfflineIndicator should show at top
```

### 3. Test Tab Transitions (2 minutes)

```bash
# 1. Open DevTools → Performance
# 2. Click "Record"
# 3. Navigate: Home → Brands → News → Friends
# 4. Stop recording
# 5. Check transition times
# ✅ Should be <100ms per transition
```

### 4. Run Tests (5 minutes)

```bash
cd frontend
npm test

# Run cache-specific tests:
npm test -- cache
```

---

## 📊 Expected Performance

**After integration, you should see**:

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Tab transition | <100ms | DevTools Performance |
| Cache read | <50ms | DevTools Performance |
| First load | <3s on 3G | DevTools Network throttling |
| Repeat load | <500ms | Navigate away and back |
| Animations | 60 FPS | DevTools Performance |

---

## 🐛 Troubleshooting

### Cache Not Persisting?

**Check**: DevTools → Application → IndexedDB → `fckfsh-cache`

**Fix**: Ensure CacheProvider wraps entire app

### Skeleton Screens Not Showing?

**Check**: Import paths correct

```tsx
import { SkeletonList } from '@/shared/ui/Skeleton/SkeletonList';
```

**Fix**: Verify file exists at `frontend/src/shared/ui/Skeleton/SkeletonList.tsx`

### Offline Mode Not Working?

**Check**: OfflineIndicator visible when offline

**Fix**: Add to App.tsx:
```tsx
<OfflineIndicator />
```

### TTL Not Expiring?

**Behavior**: Stale-while-revalidate shows stale data immediately

**Expected**: Data refreshes in background (check Network tab)

**Not a bug**: This is the designed behavior for instant UX

### 3D Models Not Caching?

**Check**: DevTools → Application → Cache Storage → `fckfsh-glb-models`

**Fix**: Ensure using Cache API adapter:
```tsx
const { modelUrl } = useCached3DModel(itemId);
```

---

## 📚 Additional Resources

- **API Reference**: [`frontend/src/shared/lib/cache/README.md`](../frontend/src/shared/lib/cache/README.md)
- **Full Spec**: [`spec.md`](spec.md)
- **Implementation Report**: [`IMPLEMENTATION_COMPLETE.md`](IMPLEMENTATION_COMPLETE.md)
- **Examples**: Check `.example.tsx` files in pages/

---

## ✅ Integration Complete Checklist

**After integration, verify**:

- [ ] App wrapped in `<CacheProvider>`
- [ ] `<OfflineIndicator />` added to layout
- [ ] At least 1 page using cache hooks
- [ ] Skeleton screens show while loading
- [ ] DevTools shows IndexedDB `fckfsh-cache` database
- [ ] Offline mode works (test by disabling network)
- [ ] Tab transitions feel instant
- [ ] Tests pass (`npm test`)

**Congratulations! 🎉 Cache system is now integrated.**

---

**Questions?** Check the [README](../frontend/src/shared/lib/cache/README.md) or [spec](spec.md).




























