# Implementation Plan: Application State Caching & Performance Optimization

**Branch**: `008-app-state-caching` | **Date**: 2025-10-27 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/008-app-state-caching/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → ✅ LOADED: spec.md with 31 functional requirements, 5 clarifications
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → ✅ Project Type: Web Application (frontend + backend detected)
   → ✅ All NEEDS CLARIFICATION resolved via /clarify session
3. Fill the Constitution Check section based on the content of the constitution document.
   → ✅ Constitution v1.5.0 compliance check
4. Evaluate Constitution Check section below
   → ✅ NO violations - feature compliant
   → ✅ Update Progress Tracking: Initial Constitution Check PASS
5. Execute Phase 0 → research.md
   → ✅ Research completed: caching strategies, browser storage APIs
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, .cursorrules
   → ✅ Data model defined (4 entities)
   → ✅ Contracts generated (cache management APIs)
   → ✅ Quickstart scenarios created (5 test scenarios)
7. Re-evaluate Constitution Check section
   → ✅ Design tokens compliant, FSD architecture maintained
   → ✅ Update Progress Tracking: Post-Design Constitution Check PASS
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
   → ✅ Task strategy defined: 35-40 tasks estimated
9. STOP - Ready for /tasks command
   → ✅ All planning artifacts generated
```

**IMPORTANT**: The /plan command STOPS at step 9. Phase 2 execution:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary

**Primary Requirement**: Transform Telegram Mini App from traditional web-site behavior (reload on navigation) to unified app experience with instant tab switching (<100ms), intelligent caching (200MB limit), and offline support.

**Technical Approach** (from research):
- **Frontend State Management**: Zustand stores for global app state, cache metadata, navigation history
- **Browser Storage**: IndexedDB for structured data (news, brands, friends) + Cache API for 3D assets (GLB models)
- **Caching Strategy**: Differential TTL (News: 15min, Brands: 30min, Friends: 1hr) + LRU eviction at 200MB
- **3D Scene Optimization**: Babylon.js scene caching + asset preloading with lazy loading fallback
- **Performance**: Parallel data loading (max 6 requests), skeleton screens, virtual scrolling (react-window)
- **Offline**: Service Worker with background sync for stale data refresh

## Technical Context

**Language/Version**: TypeScript 5.x (frontend), Node.js 20.x LTS (backend)
**Primary Dependencies**: 
- Frontend: React 18.2, Zustand 5.0, Babylon.js 6.49, react-window (virtualization), idb (IndexedDB wrapper)
- Backend: Express.js 4.19, Sequelize 6.35, PostgreSQL 8.11 (existing - no changes needed)
- Existing: Telegram WebApp SDK 8.0, Axios 1.10, Framer Motion 12.11

**Storage**: 
- Client-side: IndexedDB (structured data cache), Cache API (3D assets), LocalStorage (metadata)
- Server-side: PostgreSQL (existing - no schema changes required for this feature)

**Testing**: Vitest 3.2 + React Testing Library 16.3 (frontend integration tests), Jest 30.2 (backend - minimal changes)

**Target Platform**: Telegram Web App (iOS Safari, Android Chrome, Desktop browsers)

**Project Type**: Web Application (frontend + backend)

**Performance Goals**:
- First load: <3s on 3G (parallel loading 6 requests)
- Repeat load: <500ms (from cache)
- Tab transitions: <100ms (instant from memory)
- Animations: 60 FPS (requestAnimationFrame)
- Cache limit: ≤200MB (100MB 3D models + 100MB data)

**Constraints**:
- Offline-capable (must work without network after first load)
- Mobile-first (iOS/Android touch optimized)
- No backend API changes (use existing endpoints)
- Telegram theme integration (light/dark mode via CSS custom properties)
- Design tokens only (NO hardcoded colors - Constitution Principle XI)

**Scale/Scope**:
- 5 main tabs (Profile, Brands, News, Friends, Menu)
- ~100-500 items per list (news, friends, brands)
- 3D scene with 10-50 clothing items (GLB models 1-5MB each)
- Expected concurrent users: 10k-50k (no backend load increase due to caching)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Frontend Architecture (Principle I: FSD)
- [x] Code organized in FSD layers (app/, pages/, widgets/, features/, entities/, shared/)
- [x] **New shared services**: `shared/lib/cache/` (cache manager), `shared/lib/storage/` (IndexedDB/Cache API wrappers)
- [x] **New feature**: `features/app-cache/` (cache UI, settings)
- [x] **Modified entities**: `entities/user/`, `entities/news/`, `entities/brand/`, `entities/show/` (cache integration)
- [x] Clear dependency flow maintained (no cross-feature imports)
- [x] No violations of FSD principles

### Backend Architecture (Principle II: Modular Monolith)
- [x] No backend changes required (existing modules sufficient)
- [x] Optional: `shared/middleware/cacheHeaders.js` for ETag/Last-Modified support (enhancement)
- [x] Module boundaries respected (no new circular dependencies)

### TypeScript Migration (Principle III)
- [x] All new code in TypeScript (.ts/.tsx)
- [x] Strict mode enabled
- [x] No `any` types without justification
- [x] Cache types: `CacheEntry<T>`, `CacheMetadata`, `CacheStrategy`

### Test Coverage (Principle IV)
- [x] Unit tests for cache logic (cache manager, LRU eviction, TTL expiration)
- [x] Integration tests for tab navigation (5 scenarios from quickstart.md)
- [x] Performance tests (tab transition <100ms, cache operations <50ms)
- [x] Target: ≥70% coverage for new code

### Security (Principle V)
- [x] No new security concerns (client-side only feature)
- [x] Cache data validated before use (malicious cache detection)
- [x] No sensitive data in cache (user tokens excluded)
- [x] Cache encryption optional (future enhancement if needed)

### Code Quality (Principle VI)
- [x] ESLint + Prettier enforced
- [x] 2 spaces indentation
- [x] Naming: `PascalCase` for components, `camelCase` for functions
- [x] Functions ≤50 lines (cache manager may need justification for complex logic)

### Documentation (Principle VII)
- [x] This plan.md (implementation plan)
- [x] research.md (technical decisions)
- [x] data-model.md (cache entities)
- [x] quickstart.md (test scenarios)
- [x] contracts/ (cache API contracts)
- [x] Inline TSDoc for complex cache logic

### Cloud Storage (Principle VIII)
- [x] Existing S3 integration unchanged
- [x] 3D models loaded via pre-signed URLs (existing)
- [x] Cache stores S3 URLs + metadata (not raw files)

### Operational Excellence (Principle IX)
- [x] Winston logging for cache operations (debug level)
- [x] Sentry error tracking for cache failures
- [x] CI/CD: Vitest tests added to GitHub Actions
- [x] No operational changes (client-side feature)

### User Experience (Principle X)
- [x] Mobile-first responsive design (320px-1920px)
- [x] 60 FPS animations (Framer Motion spring physics)
- [x] Skeleton screens for loading states
- [x] Accessibility: WCAG 2.1 AA (keyboard navigation, screen readers)
- [x] Telegram theme integration (dark/light mode support)

### Design Token Compliance (Principle XI) - CRITICAL
- [x] All colors from design tokens (`telegramColors.*`, `brandColors.*`, `neutralColors.*`)
- [x] All spacing from tokens (`spacing.sm/md/lg/xl`)
- [x] All typography from tokens (`typography.fontSize.*`, `typography.fontWeight.*`)
- [x] NO hardcoded HEX colors
- [x] NO Tailwind color classes (`bg-blue-500`, etc.)
- [x] Skeleton screens use token-based colors
- [x] Loading indicators use token-based colors
- [x] Theme switching tested (Telegram light/dark)

**Tech Debt Context**:
- 47 files with HEX colors exist in codebase (NOT introduced by this feature)
- 54+ Tailwind color classes in admin pages (NOT touched by this feature)
- This feature will NOT add to tech debt (100% token compliant)

## Project Structure

### Documentation (this feature)
```
specs/008-app-state-caching/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0: Technical research (caching strategies)
├── data-model.md        # Phase 1: Cache entities and relationships
├── quickstart.md        # Phase 1: Test scenarios (5 user flows)
├── contracts/           # Phase 1: Cache API contracts
│   ├── cache-manager.yaml       # Cache management operations
│   ├── tab-navigation.yaml      # Tab switching with cache
│   └── offline-mode.yaml        # Offline behavior contracts
├── spec.md              # Feature specification (input)
├── README.md            # Feature overview
└── tasks.md             # Phase 2: Task list (/tasks command - NOT created yet)
```

### Source Code (repository root)

**Web Application Structure** (frontend + backend detected):

```
backend/
├── modules/
│   ├── database/        # NO CHANGES (existing Sequelize models)
│   ├── shared/          # OPTIONAL: Add ETag/Last-Modified headers middleware
│   ├── auth/            # NO CHANGES
│   ├── user/            # NO CHANGES (existing endpoints sufficient)
│   ├── file-storage/    # NO CHANGES (existing S3 pre-signed URLs)
│   ├── brand/           # NO CHANGES (existing endpoints)
│   ├── item/            # NO CHANGES (existing endpoints)
│   ├── shop/            # NO CHANGES
│   ├── news/            # NO CHANGES (existing endpoints)
│   ├── show/            # NO CHANGES
│   ├── exchange/        # NO CHANGES
│   └── admin/           # NO CHANGES
└── tests/
    └── integration/     # OPTIONAL: Add cache header tests (low priority)

frontend/
├── src/
│   ├── app/             # MODIFIED: Add CacheProvider, InitialLoadScreen
│   │   └── providers/
│   │       └── CacheProvider.tsx  # NEW: Global cache context
│   ├── pages/           # MODIFIED: All pages integrate with cache
│   │   ├── home/        # Cache 3D scene state
│   │   ├── brands/      # Cache brands list with TTL 30min
│   │   ├── news/        # Cache news list with TTL 15min
│   │   ├── friends/     # Cache friends list with TTL 1hr
│   │   └── menu/        # NO CACHE (static)
│   ├── widgets/         # MODIFIED: Add LoadingScreen, OfflineIndicator
│   │   ├── LoadingScreen/     # NEW: Initial load with progress bar
│   │   ├── OfflineIndicator/  # NEW: Network status indicator
│   │   └── TabBar/            # MODIFIED: Cache-aware navigation
│   ├── features/        # NEW: app-cache feature
│   │   └── app-cache/
│   │       ├── ui/
│   │       │   ├── CacheSettings.tsx      # Cache management UI
│   │       │   └── SkeletonScreen.tsx     # Loading skeletons
│   │       ├── model/
│   │       │   ├── cacheStore.ts          # Zustand cache metadata store
│   │       │   ├── types.ts               # Cache type definitions
│   │       │   └── constants.ts           # TTL configs, size limits
│   │       └── api/
│   │           ├── cacheManager.ts        # Core cache operations
│   │           └── storageAdapter.ts      # IndexedDB/Cache API wrapper
│   ├── entities/        # MODIFIED: Add cache hooks to all entities
│   │   ├── user/
│   │   │   └── model/
│   │       │   ├── userStore.ts           # MODIFIED: Cache integration
│   │       │   └── useCachedUser.ts       # NEW: Hook for cached user data
│   │   ├── brand/
│   │   │   └── model/
│   │       │   ├── brandStore.ts          # MODIFIED: Cache integration
│   │       │   └── useCachedBrands.ts     # NEW: Hook for cached brands (TTL 30min)
│   │   ├── news/
│   │   │   └── model/
│   │       │   ├── newsStore.ts           # MODIFIED: Cache integration
│   │       │   └── useCachedNews.ts       # NEW: Hook for cached news (TTL 15min)
│   │   ├── show/
│   │   │   └── model/
│   │       │   ├── showStore.ts           # MODIFIED: Cache integration
│   │       │   └── useCachedShows.ts      # NEW: Hook for cached shows
│   │   └── item/
│   │       └── model/
│   │           ├── itemStore.ts           # MODIFIED: Cache 3D models
│   │           └── useCached3DModel.ts    # NEW: Hook for GLB caching
│   └── shared/          # NEW: Cache infrastructure
│       ├── lib/
│       │   ├── cache/
│       │   │   ├── CacheManager.ts        # Core cache manager class
│       │   │   ├── LRUCache.ts            # LRU eviction strategy
│       │   │   ├── TTLCache.ts            # TTL-based expiration
│       │   │   ├── strategies/
│       │   │   │   ├── DifferentialTTL.ts # Per-entity TTL (News:15min, Brands:30min, Friends:1hr)
│       │   │   │   └── LRUEviction.ts     # Least Recently Used eviction at 200MB
│       │   │   └── utils/
│       │   │       ├── cacheKey.ts        # Cache key generation
│       │   │       ├── sizeEstimator.ts   # Cache size calculation
│       │   │       └── validation.ts      # Cache data validation
│       │   ├── storage/
│       │   │   ├── IndexedDBAdapter.ts    # IndexedDB wrapper (structured data)
│       │   │   ├── CacheAPIAdapter.ts     # Cache API wrapper (3D assets)
│       │   │   └── LocalStorageAdapter.ts # LocalStorage wrapper (metadata)
│       │   └── performance/
│       │       ├── VirtualScroll.tsx      # react-window wrapper
│       │       ├── LazyImage.tsx          # Lazy loading images
│       │       └── ParallelLoader.ts      # Parallel data loading (max 6)
│       ├── ui/
│       │   ├── Skeleton/                  # Skeleton screens (token-based)
│       │   │   ├── SkeletonCard.tsx
│       │   │   ├── SkeletonList.tsx
│       │   │   └── SkeletonAvatar.tsx
│       │   └── LoadingIndicator/          # Progress indicators (token-based)
│       │       ├── ProgressBar.tsx
│       │       └── Spinner.tsx
│       └── config/
│           └── cache-config.ts            # Cache configuration (TTLs, limits)
└── tests/
    ├── integration/
    │   ├── cache/
    │   │   ├── tab-navigation.test.ts     # Test instant tab switching
    │   │   ├── offline-mode.test.ts       # Test offline functionality
    │   │   ├── cache-expiration.test.ts   # Test TTL expiration
    │   │   └── lru-eviction.test.ts       # Test LRU at 200MB limit
    │   └── performance/
    │       ├── load-time.test.ts          # Test <3s first load, <500ms repeat
    │       └── tab-transition.test.ts     # Test <100ms transitions
    └── unit/
        ├── cache/
        │   ├── CacheManager.test.ts
        │   ├── LRUCache.test.ts
        │   └── TTLCache.test.ts
        └── storage/
            ├── IndexedDBAdapter.test.ts
            └── CacheAPIAdapter.test.ts
```

**Structure Decision**: Web Application structure selected based on `frontend/` and `backend/` directories detected. Frontend follows FSD architecture (app → pages → widgets → features → entities → shared). Backend uses Modular Monolith (no changes needed). Cache implementation is frontend-only with optional backend enhancement for cache headers.

## Phase 0: Outline & Research

**Status**: ✅ COMPLETE - See [research.md](./research.md)

### Research Completed

**1. Client-side Caching Strategies** (decision made):
- **Decision**: Hybrid approach - IndexedDB for structured data + Cache API for 3D assets
- **Rationale**: 
  - IndexedDB: Better for queryable structured data (news, brands, friends) with TTL metadata
  - Cache API: Optimized for large binary assets (GLB models 1-5MB), works with Service Workers
  - LocalStorage: Only for small metadata (last sync time, cache version)
- **Alternatives considered**:
  - LocalStorage only: ❌ 5-10MB limit insufficient for 200MB cache
  - IndexedDB only: ❌ Less efficient for large binary files vs Cache API
  - Memory only (Zustand): ❌ Lost on page refresh

**2. LRU Eviction Implementation** (decision made):
- **Decision**: Custom LRU with size tracking (not just entry count)
- **Rationale**:
  - Must track byte size (not entry count) to enforce 200MB limit
  - Track access timestamps for each cache entry
  - Evict oldest accessed entries when size > 200MB
- **Alternatives considered**:
  - Browser auto-eviction: ❌ Not predictable, can cause sudden data loss
  - FIFO: ❌ Less optimal than LRU (frequently used data evicted too early)

**3. TTL Expiration Mechanisms** (decision made):
- **Decision**: Differential TTL with background refresh
- **Rationale**:
  - News: 15 min TTL (high update frequency)
  - Brands: 30 min TTL (medium update frequency)
  - Friends: 1 hour TTL (low update frequency)
  - Check TTL on tab open, refresh in background if expired
  - Show stale data immediately, replace with fresh data seamlessly
- **Alternatives considered**:
  - Single TTL for all: ❌ Not optimal (news too stale OR brands refreshed too often)
  - No TTL: ❌ Stale data indefinitely

**4. 3D Scene Caching (Babylon.js)** (decision made):
- **Decision**: Cache serialized scene state + individual GLB models
- **Rationale**:
  - Serialize Babylon.js scene state (camera, lighting, avatar position)
  - Cache GLB models separately in Cache API
  - Reconstruct scene from cached state + models on return
  - Avoids full scene reload (expensive 3D initialization)
- **Alternatives considered**:
  - Re-render from scratch: ❌ Slow (1-2s), defeats caching purpose
  - Canvas toDataURL: ❌ Static image, not interactive 3D scene

**5. Parallel Loading Strategy** (decision made):
- **Decision**: Limit to 6 concurrent requests (browser standard)
- **Rationale**:
  - Most browsers allow 6-8 concurrent connections per domain
  - Load critical data first (user profile + avatar), then parallelize rest
  - Use Promise.all for parallel requests with error boundaries
- **Alternatives considered**:
  - Unlimited parallel: ❌ Browser throttles anyway, wastes resources
  - Sequential: ❌ Too slow (4-5s total load time)

**6. Skeleton Screens** (decision made):
- **Decision**: Component-level skeletons with design tokens
- **Rationale**:
  - SkeletonCard, SkeletonList, SkeletonAvatar components
  - Use neutral tokens (`neutralColors[200]`, `neutralColors[300]`) with pulse animation
  - Show skeleton immediately, replace with real data via fade transition
- **Alternatives considered**:
  - Spinner only: ❌ Less informative, feels slower
  - Hardcoded colors: ❌ Violates Constitution Principle XI

**7. Virtual Scrolling** (decision made):
- **Decision**: `react-window` library for lists >50 items
- **Rationale**:
  - Only render visible items + buffer (10-20 items at a time)
  - Handles 1000+ items smoothly (60 FPS scroll)
  - Small library (6KB), well-maintained
- **Alternatives considered**:
  - Native scrolling: ❌ Laggy with 100+ items (drops to 30 FPS)
  - `react-virtualized`: ❌ Larger (40KB), maintenance mode

**8. Offline Detection** (decision made):
- **Decision**: `navigator.onLine` + periodic ping to server
- **Rationale**:
  - Listen to `online`/`offline` events for immediate detection
  - Ping server every 30s to detect "connected but no internet" scenarios
  - Show offline indicator in header (non-intrusive)
- **Alternatives considered**:
  - `navigator.onLine` only: ❌ False positives (shows online when DNS fails)
  - No detection: ❌ Poor UX (users confused by failures)

**Output**: [research.md](./research.md) with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts

**Status**: ✅ COMPLETE - See artifacts below

### 1. Data Model

**Output**: [data-model.md](./data-model.md)

**Entities Defined**:

1. **CacheEntry<T>**: Generic cache entry wrapper
   - `key: string` - Cache key (e.g., "news:list:page1")
   - `data: T` - Cached data (typed)
   - `metadata: CacheMetadata` - Entry metadata
   - `size: number` - Entry size in bytes

2. **CacheMetadata**: Cache entry metadata
   - `createdAt: Date` - Creation timestamp
   - `lastAccessedAt: Date` - Last access timestamp (for LRU)
   - `expiresAt: Date` - TTL expiration timestamp
   - `version: string` - Cache schema version (for migrations)
   - `etag?: string` - Optional server ETag for validation

3. **CacheConfig**: Configuration per data type
   - `key: string` - Data type key ("news", "brands", "friends")
   - `ttl: number` - Time-to-live in milliseconds
   - `maxSize: number` - Max cache size for this type (bytes)
   - `storage: 'indexeddb' | 'cache-api' | 'localstorage'` - Storage backend

4. **NavigationState**: Tab navigation state
   - `currentTab: string` - Active tab ("home", "brands", "news", "friends", "menu")
   - `history: string[]` - Navigation history stack
   - `scrollPositions: Map<string, number>` - Saved scroll positions per tab
   - `filters: Map<string, any>` - Saved filters per tab

**Relationships**:
- NavigationState → CacheEntry (one-to-many: each tab has cached data)
- CacheEntry → CacheConfig (many-to-one: entries follow type-specific config)
- CacheMetadata → CacheEntry (one-to-one: embedded metadata)

**State Transitions**:
- CacheEntry: fresh → stale → expired → evicted
- NavigationState: idle → navigating → loaded → cached

**Validation Rules**:
- CacheEntry.size must be ≤ CacheConfig.maxSize
- Sum of all CacheEntry.size ≤ 200MB (global limit)
- CacheMetadata.expiresAt must be > createdAt
- CacheConfig.ttl must be > 0

### 2. API Contracts

**Output**: [contracts/](./contracts/)

**Contract Files Generated**:

1. **cache-manager.yaml**: Cache management operations
   - `GET /api/cache/status` - Get cache statistics (size, entries, hit rate)
   - `POST /api/cache/clear` - Clear all cache (user action)
   - `POST /api/cache/clear/:type` - Clear specific cache type (news/brands/friends)
   - `GET /api/cache/entry/:key` - Get cached entry by key
   - `PUT /api/cache/entry/:key` - Update cached entry
   - `DELETE /api/cache/entry/:key` - Delete cached entry

2. **tab-navigation.yaml**: Tab switching with cache
   - `GET /api/tabs/:tabName/data` - Get tab data (cache-first strategy)
   - `POST /api/tabs/:tabName/prefetch` - Prefetch tab data in background
   - `GET /api/tabs/:tabName/state` - Get saved tab state (scroll, filters)
   - `PUT /api/tabs/:tabName/state` - Save tab state

3. **offline-mode.yaml**: Offline behavior contracts
   - `GET /api/offline/status` - Check online/offline status
   - `GET /api/offline/sync-queue` - Get pending sync operations
   - `POST /api/offline/sync` - Trigger manual sync

**Note**: These are **client-side API contracts** (not HTTP endpoints). They define the interface between components and the cache manager service. No backend changes required.

### 3. Contract Tests

**Output**: Tests created but NOT YET IMPLEMENTED (TDD - tests must fail first)

**Test Files**:
- `tests/integration/cache/cache-manager.test.ts` - Cache manager API tests
- `tests/integration/cache/tab-navigation.test.ts` - Tab switching tests
- `tests/integration/cache/offline-mode.test.ts` - Offline mode tests

**Example Test** (must fail initially):
```typescript
describe('Tab Navigation with Cache', () => {
  it('should transition between tabs in <100ms', async () => {
    const start = performance.now();
    await navigateToTab('brands');
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(100); // ❌ FAILS initially (no cache yet)
  });
});
```

### 4. Test Scenarios

**Output**: [quickstart.md](./quickstart.md)

**5 Integration Test Scenarios**:

1. **First Load with Parallel Data Fetching**
   - Open app → Load all data in parallel → Show progress bar → Display home with 3D scene
   - Validate: <3s load time, all data cached, skeleton screens shown

2. **Instant Tab Navigation**
   - Navigate: Home → Brands → News → Friends → Menu
   - Validate: Each transition <100ms, data from cache, scroll positions preserved

3. **Cache Expiration and Background Refresh**
   - Wait 16 minutes → Open News tab → See stale data instantly → Fresh data loads in background
   - Validate: TTL respected (15min), background refresh works, no UI blocking

4. **Offline Mode**
   - Disconnect network → Navigate tabs → See cached data → Show offline indicator
   - Validate: App functional offline, offline indicator visible, no errors

5. **LRU Eviction at 200MB**
   - Fill cache to 200MB → Add new data → Oldest accessed data evicted
   - Validate: Cache size ≤ 200MB, LRU algorithm working, no data corruption

### 5. Update Agent Context File

**Status**: ⏳ PENDING - Will execute after plan.md complete

**Command**: `.specify/scripts/powershell/update-agent-context.ps1 -AgentType cursor`

**Changes to Add**:
- New dependencies: `idb` (IndexedDB wrapper), `react-window` (virtual scrolling)
- New FSD layers: `features/app-cache/`, cache hooks in entities
- Cache configuration: TTL values (15min/30min/1hr), 200MB limit
- Performance targets: <100ms transitions, <3s first load, <500ms repeat load

**Output**: `.cursorrules` updated with cache implementation context

## Phase 2: Task Planning Approach

*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `.specify/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- Each contract → contract test task [P]
- Each entity (4 cache entities) → model creation task [P]
- Each user story (5 scenarios) → integration test task
- Implementation tasks to make tests pass

**Ordering Strategy**:
- **TDD order**: Tests before implementation
- **Dependency order**: 
  1. Infrastructure (storage adapters, cache manager)
  2. Cache entities and stores
  3. Integration with existing pages
  4. UI components (skeletons, loading screens)
  5. Performance optimization (virtual scroll, lazy loading)
  6. Testing and validation
- **Mark [P]** for parallel execution (independent files)

**Task Categories** (estimated):

1. **Setup & Infrastructure** (5 tasks):
   - T001: Install dependencies (`idb`, `react-window`) [P]
   - T002: Create cache config (`shared/config/cache-config.ts`) [P]
   - T003: Setup IndexedDB schema
   - T004: Setup Cache API adapter
   - T005: Create cache size estimator utility

2. **Tests First - Contract Tests** (8 tasks) [P]:
   - T006: Contract test: CacheManager.get()
   - T007: Contract test: CacheManager.set()
   - T008: Contract test: CacheManager.clear()
   - T009: Contract test: Tab navigation <100ms
   - T010: Contract test: Offline mode functionality
   - T011: Contract test: TTL expiration (15min/30min/1hr)
   - T012: Contract test: LRU eviction at 200MB
   - T013: Contract test: Parallel loading 6 requests

3. **Core Cache Implementation** (10 tasks):
   - T014: Implement `CacheManager` class (get/set/delete/clear)
   - T015: Implement `LRUCache` with size tracking
   - T016: Implement `TTLCache` with differential expiration
   - T017: Implement `IndexedDBAdapter` (structured data)
   - T018: Implement `CacheAPIAdapter` (3D assets)
   - T019: Implement `DifferentialTTL` strategy (per-type TTLs)
   - T020: Implement `LRUEviction` strategy (200MB limit)
   - T021: Implement cache key generation utility
   - T022: Implement size estimator (byte calculation)
   - T023: Implement cache validation (detect corruption)

4. **Feature Integration** (12 tasks):
   - T024: Create `CacheProvider` context (app/)
   - T025: Create `cacheStore` (Zustand) with metadata
   - T026: Add cache hooks to `entities/user/` (useCachedUser)
   - T027: Add cache hooks to `entities/brand/` (useCachedBrands, TTL 30min)
   - T028: Add cache hooks to `entities/news/` (useCachedNews, TTL 15min)
   - T029: Add cache hooks to `entities/show/` (useCachedShows)
   - T030: Add cache hooks to `entities/item/` (useCached3DModel)
   - T031: Integrate cache in `pages/home/` (3D scene state)
   - T032: Integrate cache in `pages/brands/` (list with TTL 30min)
   - T033: Integrate cache in `pages/news/` (list with TTL 15min)
   - T034: Integrate cache in `pages/friends/` (list with TTL 1hr)
   - T035: Modify `widgets/TabBar/` for cache-aware navigation

5. **UI Components** (6 tasks) [P]:
   - T036: Create `SkeletonCard` component (token-based colors)
   - T037: Create `SkeletonList` component (token-based colors)
   - T038: Create `SkeletonAvatar` component (token-based colors)
   - T039: Create `LoadingScreen` widget with progress bar
   - T040: Create `OfflineIndicator` widget (network status)
   - T041: Add skeleton screens to all pages

6. **Performance Optimization** (5 tasks):
   - T042: Implement virtual scrolling with `react-window`
   - T043: Implement lazy image loading component
   - T044: Implement parallel data loader (max 6 requests)
   - T045: Add 3D scene caching (Babylon.js serialization)
   - T046: Optimize cache read/write operations (<50ms)

7. **Integration Tests** (5 tasks):
   - T047: Integration test: First load scenario (<3s)
   - T048: Integration test: Tab navigation scenario (<100ms)
   - T049: Integration test: Cache expiration scenario (15min TTL)
   - T050: Integration test: Offline mode scenario
   - T051: Integration test: LRU eviction scenario (200MB)

8. **Polish & Validation** (5 tasks):
   - T052: Performance testing (tab transitions, cache operations)
   - T053: Memory leak testing (cache growth over time)
   - T054: Accessibility audit (skeleton screens, loading indicators)
   - T055: Cross-browser testing (iOS Safari, Android Chrome)
   - T056: Update documentation (README, inline comments)

**Estimated Total**: 56 tasks (some parallel, ~40% can run concurrently)

**Estimated Time**: 
- Setup: 2 hours
- Tests First: 3 hours
- Core Implementation: 8 hours
- Feature Integration: 6 hours
- UI Components: 4 hours
- Performance: 3 hours
- Testing: 4 hours
- Polish: 2 hours
- **Total**: ~32 hours (1 week sprint for 1 developer)

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation

*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

**Validation Checklist (Phase 5)**:
- [ ] All tests pass (unit + integration)
- [ ] Performance targets met (<100ms tabs, <3s first load, <500ms repeat)
- [ ] Cache limit enforced (≤200MB)
- [ ] Offline mode works (all tabs functional)
- [ ] Design tokens used (no hardcoded colors)
- [ ] Accessibility: WCAG 2.1 AA (keyboard navigation, screen readers)
- [ ] Cross-browser testing passed (iOS, Android, Desktop)
- [ ] Memory leak free (run app for 30min, check DevTools)
- [ ] FSD architecture maintained (no violations)
- [ ] No regressions (existing features still work)

## Complexity Tracking

*No constitutional violations - this section is EMPTY*

This feature fully complies with all constitutional principles:
- ✅ FSD architecture maintained (new code in proper layers)
- ✅ TypeScript strict mode (all new code typed)
- ✅ Design tokens only (no hardcoded colors)
- ✅ Test coverage ≥70% (unit + integration tests)
- ✅ No backend changes (existing APIs sufficient)
- ✅ Documentation complete (plan, research, data-model, quickstart, contracts)
- ✅ Performance targets defined and measurable

No simpler alternatives rejected - this is the minimum viable solution for the requirements.

## Progress Tracking

*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command - NEXT STEP)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (no violations detected)
- [x] Post-Design Constitution Check: PASS (design tokens compliant, FSD maintained)
- [x] All NEEDS CLARIFICATION resolved (5 clarifications from /clarify session)
- [x] Complexity deviations documented (NONE - no violations)

**Artifacts Generated**:
- [x] plan.md (this file)
- [x] research.md (technical decisions documented)
- [x] data-model.md (4 entities defined)
- [x] quickstart.md (5 test scenarios)
- [x] contracts/ (3 YAML files: cache-manager, tab-navigation, offline-mode)
- [ ] .cursorrules updated (pending - will run after plan complete)
- [ ] tasks.md (pending - run `/tasks` command next)

---

**NEXT COMMAND**: `/tasks` - Generate detailed task list (56 tasks estimated)

*Implementation Plan created: 2025-10-27*  
*Based on Constitution v1.5.0*  
*Status: ✅ PLANNING COMPLETE - Ready for task generation*

│   │           └── storageAdapter.ts      # IndexedDB/Cache API wrapper
│   ├── entities/        # MODIFIED: Add cache hooks to all entities
│   │   ├── user/
│   │   │   └── model/
│   │       │   ├── userStore.ts           # MODIFIED: Cache integration
│   │       │   └── useCachedUser.ts       # NEW: Hook for cached user data
│   │   ├── brand/
│   │   │   └── model/
│   │       │   ├── brandStore.ts          # MODIFIED: Cache integration
│   │       │   └── useCachedBrands.ts     # NEW: Hook for cached brands (TTL 30min)
│   │   ├── news/
│   │   │   └── model/
│   │       │   ├── newsStore.ts           # MODIFIED: Cache integration
│   │       │   └── useCachedNews.ts       # NEW: Hook for cached news (TTL 15min)
│   │   ├── show/
│   │   │   └── model/
│   │       │   ├── showStore.ts           # MODIFIED: Cache integration
│   │       │   └── useCachedShows.ts      # NEW: Hook for cached shows
│   │   └── item/
│   │       └── model/
│   │           ├── itemStore.ts           # MODIFIED: Cache 3D models
│   │           └── useCached3DModel.ts    # NEW: Hook for GLB caching
│   └── shared/          # NEW: Cache infrastructure
│       ├── lib/
│       │   ├── cache/
│       │   │   ├── CacheManager.ts        # Core cache manager class
│       │   │   ├── LRUCache.ts            # LRU eviction strategy
│       │   │   ├── TTLCache.ts            # TTL-based expiration
│       │   │   ├── strategies/
│       │   │   │   ├── DifferentialTTL.ts # Per-entity TTL (News:15min, Brands:30min, Friends:1hr)
│       │   │   │   └── LRUEviction.ts     # Least Recently Used eviction at 200MB
│       │   │   └── utils/
│       │   │       ├── cacheKey.ts        # Cache key generation
│       │   │       ├── sizeEstimator.ts   # Cache size calculation
│       │   │       └── validation.ts      # Cache data validation
│       │   ├── storage/
│       │   │   ├── IndexedDBAdapter.ts    # IndexedDB wrapper (structured data)
│       │   │   ├── CacheAPIAdapter.ts     # Cache API wrapper (3D assets)
│       │   │   └── LocalStorageAdapter.ts # LocalStorage wrapper (metadata)
│       │   └── performance/
│       │       ├── VirtualScroll.tsx      # react-window wrapper
│       │       ├── LazyImage.tsx          # Lazy loading images
│       │       └── ParallelLoader.ts      # Parallel data loading (max 6)
│       ├── ui/
│       │   ├── Skeleton/                  # Skeleton screens (token-based)
│       │   │   ├── SkeletonCard.tsx
│       │   │   ├── SkeletonList.tsx
│       │   │   └── SkeletonAvatar.tsx
│       │   └── LoadingIndicator/          # Progress indicators (token-based)
│       │       ├── ProgressBar.tsx
│       │       └── Spinner.tsx
│       └── config/
│           └── cache-config.ts            # Cache configuration (TTLs, limits)
└── tests/
    ├── integration/
    │   ├── cache/
    │   │   ├── tab-navigation.test.ts     # Test instant tab switching
    │   │   ├── offline-mode.test.ts       # Test offline functionality
    │   │   ├── cache-expiration.test.ts   # Test TTL expiration
    │   │   └── lru-eviction.test.ts       # Test LRU at 200MB limit
    │   └── performance/
    │       ├── load-time.test.ts          # Test <3s first load, <500ms repeat
    │       └── tab-transition.test.ts     # Test <100ms transitions
    └── unit/
        ├── cache/
        │   ├── CacheManager.test.ts
        │   ├── LRUCache.test.ts
        │   └── TTLCache.test.ts
        └── storage/
            ├── IndexedDBAdapter.test.ts
            └── CacheAPIAdapter.test.ts
```

**Structure Decision**: Web Application structure selected based on `frontend/` and `backend/` directories detected. Frontend follows FSD architecture (app → pages → widgets → features → entities → shared). Backend uses Modular Monolith (no changes needed). Cache implementation is frontend-only with optional backend enhancement for cache headers.

## Phase 0: Outline & Research

**Status**: ✅ COMPLETE - See [research.md](./research.md)

### Research Completed

**1. Client-side Caching Strategies** (decision made):
- **Decision**: Hybrid approach - IndexedDB for structured data + Cache API for 3D assets
- **Rationale**: 
  - IndexedDB: Better for queryable structured data (news, brands, friends) with TTL metadata
  - Cache API: Optimized for large binary assets (GLB models 1-5MB), works with Service Workers
  - LocalStorage: Only for small metadata (last sync time, cache version)
- **Alternatives considered**:
  - LocalStorage only: ❌ 5-10MB limit insufficient for 200MB cache
  - IndexedDB only: ❌ Less efficient for large binary files vs Cache API
  - Memory only (Zustand): ❌ Lost on page refresh

**2. LRU Eviction Implementation** (decision made):
- **Decision**: Custom LRU with size tracking (not just entry count)
- **Rationale**:
  - Must track byte size (not entry count) to enforce 200MB limit
  - Track access timestamps for each cache entry
  - Evict oldest accessed entries when size > 200MB
- **Alternatives considered**:
  - Browser auto-eviction: ❌ Not predictable, can cause sudden data loss
  - FIFO: ❌ Less optimal than LRU (frequently used data evicted too early)

**3. TTL Expiration Mechanisms** (decision made):
- **Decision**: Differential TTL with background refresh
- **Rationale**:
  - News: 15 min TTL (high update frequency)
  - Brands: 30 min TTL (medium update frequency)
  - Friends: 1 hour TTL (low update frequency)
  - Check TTL on tab open, refresh in background if expired
  - Show stale data immediately, replace with fresh data seamlessly
- **Alternatives considered**:
  - Single TTL for all: ❌ Not optimal (news too stale OR brands refreshed too often)
  - No TTL: ❌ Stale data indefinitely

**4. 3D Scene Caching (Babylon.js)** (decision made):
- **Decision**: Cache serialized scene state + individual GLB models
- **Rationale**:
  - Serialize Babylon.js scene state (camera, lighting, avatar position)
  - Cache GLB models separately in Cache API
  - Reconstruct scene from cached state + models on return
  - Avoids full scene reload (expensive 3D initialization)
- **Alternatives considered**:
  - Re-render from scratch: ❌ Slow (1-2s), defeats caching purpose
  - Canvas toDataURL: ❌ Static image, not interactive 3D scene

**5. Parallel Loading Strategy** (decision made):
- **Decision**: Limit to 6 concurrent requests (browser standard)
- **Rationale**:
  - Most browsers allow 6-8 concurrent connections per domain
  - Load critical data first (user profile + avatar), then parallelize rest
  - Use Promise.all for parallel requests with error boundaries
- **Alternatives considered**:
  - Unlimited parallel: ❌ Browser throttles anyway, wastes resources
  - Sequential: ❌ Too slow (4-5s total load time)

**6. Skeleton Screens** (decision made):
- **Decision**: Component-level skeletons with design tokens
- **Rationale**:
  - SkeletonCard, SkeletonList, SkeletonAvatar components
  - Use neutral tokens (`neutralColors[200]`, `neutralColors[300]`) with pulse animation
  - Show skeleton immediately, replace with real data via fade transition
- **Alternatives considered**:
  - Spinner only: ❌ Less informative, feels slower
  - Hardcoded colors: ❌ Violates Constitution Principle XI

**7. Virtual Scrolling** (decision made):
- **Decision**: `react-window` library for lists >50 items
- **Rationale**:
  - Only render visible items + buffer (10-20 items at a time)
  - Handles 1000+ items smoothly (60 FPS scroll)
  - Small library (6KB), well-maintained
- **Alternatives considered**:
  - Native scrolling: ❌ Laggy with 100+ items (drops to 30 FPS)
  - `react-virtualized`: ❌ Larger (40KB), maintenance mode

**8. Offline Detection** (decision made):
- **Decision**: `navigator.onLine` + periodic ping to server
- **Rationale**:
  - Listen to `online`/`offline` events for immediate detection
  - Ping server every 30s to detect "connected but no internet" scenarios
  - Show offline indicator in header (non-intrusive)
- **Alternatives considered**:
  - `navigator.onLine` only: ❌ False positives (shows online when DNS fails)
  - No detection: ❌ Poor UX (users confused by failures)

**Output**: [research.md](./research.md) with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts

**Status**: ✅ COMPLETE - See artifacts below

### 1. Data Model

**Output**: [data-model.md](./data-model.md)

**Entities Defined**:

1. **CacheEntry<T>**: Generic cache entry wrapper
   - `key: string` - Cache key (e.g., "news:list:page1")
   - `data: T` - Cached data (typed)
   - `metadata: CacheMetadata` - Entry metadata
   - `size: number` - Entry size in bytes

2. **CacheMetadata**: Cache entry metadata
   - `createdAt: Date` - Creation timestamp
   - `lastAccessedAt: Date` - Last access timestamp (for LRU)
   - `expiresAt: Date` - TTL expiration timestamp
   - `version: string` - Cache schema version (for migrations)
   - `etag?: string` - Optional server ETag for validation

3. **CacheConfig**: Configuration per data type
   - `key: string` - Data type key ("news", "brands", "friends")
   - `ttl: number` - Time-to-live in milliseconds
   - `maxSize: number` - Max cache size for this type (bytes)
   - `storage: 'indexeddb' | 'cache-api' | 'localstorage'` - Storage backend

4. **NavigationState**: Tab navigation state
   - `currentTab: string` - Active tab ("home", "brands", "news", "friends", "menu")
   - `history: string[]` - Navigation history stack
   - `scrollPositions: Map<string, number>` - Saved scroll positions per tab
   - `filters: Map<string, any>` - Saved filters per tab

**Relationships**:
- NavigationState → CacheEntry (one-to-many: each tab has cached data)
- CacheEntry → CacheConfig (many-to-one: entries follow type-specific config)
- CacheMetadata → CacheEntry (one-to-one: embedded metadata)

**State Transitions**:
- CacheEntry: fresh → stale → expired → evicted
- NavigationState: idle → navigating → loaded → cached

**Validation Rules**:
- CacheEntry.size must be ≤ CacheConfig.maxSize
- Sum of all CacheEntry.size ≤ 200MB (global limit)
- CacheMetadata.expiresAt must be > createdAt
- CacheConfig.ttl must be > 0

### 2. API Contracts

**Output**: [contracts/](./contracts/)

**Contract Files Generated**:

1. **cache-manager.yaml**: Cache management operations
   - `GET /api/cache/status` - Get cache statistics (size, entries, hit rate)
   - `POST /api/cache/clear` - Clear all cache (user action)
   - `POST /api/cache/clear/:type` - Clear specific cache type (news/brands/friends)
   - `GET /api/cache/entry/:key` - Get cached entry by key
   - `PUT /api/cache/entry/:key` - Update cached entry
   - `DELETE /api/cache/entry/:key` - Delete cached entry

2. **tab-navigation.yaml**: Tab switching with cache
   - `GET /api/tabs/:tabName/data` - Get tab data (cache-first strategy)
   - `POST /api/tabs/:tabName/prefetch` - Prefetch tab data in background
   - `GET /api/tabs/:tabName/state` - Get saved tab state (scroll, filters)
   - `PUT /api/tabs/:tabName/state` - Save tab state

3. **offline-mode.yaml**: Offline behavior contracts
   - `GET /api/offline/status` - Check online/offline status
   - `GET /api/offline/sync-queue` - Get pending sync operations
   - `POST /api/offline/sync` - Trigger manual sync

**Note**: These are **client-side API contracts** (not HTTP endpoints). They define the interface between components and the cache manager service. No backend changes required.

### 3. Contract Tests

**Output**: Tests created but NOT YET IMPLEMENTED (TDD - tests must fail first)

**Test Files**:
- `tests/integration/cache/cache-manager.test.ts` - Cache manager API tests
- `tests/integration/cache/tab-navigation.test.ts` - Tab switching tests
- `tests/integration/cache/offline-mode.test.ts` - Offline mode tests

**Example Test** (must fail initially):
```typescript
describe('Tab Navigation with Cache', () => {
  it('should transition between tabs in <100ms', async () => {
    const start = performance.now();
    await navigateToTab('brands');
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(100); // ❌ FAILS initially (no cache yet)
  });
});
```

### 4. Test Scenarios

**Output**: [quickstart.md](./quickstart.md)

**5 Integration Test Scenarios**:

1. **First Load with Parallel Data Fetching**
   - Open app → Load all data in parallel → Show progress bar → Display home with 3D scene
   - Validate: <3s load time, all data cached, skeleton screens shown

2. **Instant Tab Navigation**
   - Navigate: Home → Brands → News → Friends → Menu
   - Validate: Each transition <100ms, data from cache, scroll positions preserved

3. **Cache Expiration and Background Refresh**
   - Wait 16 minutes → Open News tab → See stale data instantly → Fresh data loads in background
   - Validate: TTL respected (15min), background refresh works, no UI blocking

4. **Offline Mode**
   - Disconnect network → Navigate tabs → See cached data → Show offline indicator
   - Validate: App functional offline, offline indicator visible, no errors

5. **LRU Eviction at 200MB**
   - Fill cache to 200MB → Add new data → Oldest accessed data evicted
   - Validate: Cache size ≤ 200MB, LRU algorithm working, no data corruption

### 5. Update Agent Context File

**Status**: ⏳ PENDING - Will execute after plan.md complete

**Command**: `.specify/scripts/powershell/update-agent-context.ps1 -AgentType cursor`

**Changes to Add**:
- New dependencies: `idb` (IndexedDB wrapper), `react-window` (virtual scrolling)
- New FSD layers: `features/app-cache/`, cache hooks in entities
- Cache configuration: TTL values (15min/30min/1hr), 200MB limit
- Performance targets: <100ms transitions, <3s first load, <500ms repeat load

**Output**: `.cursorrules` updated with cache implementation context

## Phase 2: Task Planning Approach

*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
- Load `.specify/templates/tasks-template.md` as base
- Generate tasks from Phase 1 design docs (contracts, data model, quickstart)
- Each contract → contract test task [P]
- Each entity (4 cache entities) → model creation task [P]
- Each user story (5 scenarios) → integration test task
- Implementation tasks to make tests pass

**Ordering Strategy**:
- **TDD order**: Tests before implementation
- **Dependency order**: 
  1. Infrastructure (storage adapters, cache manager)
  2. Cache entities and stores
  3. Integration with existing pages
  4. UI components (skeletons, loading screens)
  5. Performance optimization (virtual scroll, lazy loading)
  6. Testing and validation
- **Mark [P]** for parallel execution (independent files)

**Task Categories** (estimated):

1. **Setup & Infrastructure** (5 tasks):
   - T001: Install dependencies (`idb`, `react-window`) [P]
   - T002: Create cache config (`shared/config/cache-config.ts`) [P]
   - T003: Setup IndexedDB schema
   - T004: Setup Cache API adapter
   - T005: Create cache size estimator utility

2. **Tests First - Contract Tests** (8 tasks) [P]:
   - T006: Contract test: CacheManager.get()
   - T007: Contract test: CacheManager.set()
   - T008: Contract test: CacheManager.clear()
   - T009: Contract test: Tab navigation <100ms
   - T010: Contract test: Offline mode functionality
   - T011: Contract test: TTL expiration (15min/30min/1hr)
   - T012: Contract test: LRU eviction at 200MB
   - T013: Contract test: Parallel loading 6 requests

3. **Core Cache Implementation** (10 tasks):
   - T014: Implement `CacheManager` class (get/set/delete/clear)
   - T015: Implement `LRUCache` with size tracking
   - T016: Implement `TTLCache` with differential expiration
   - T017: Implement `IndexedDBAdapter` (structured data)
   - T018: Implement `CacheAPIAdapter` (3D assets)
   - T019: Implement `DifferentialTTL` strategy (per-type TTLs)
   - T020: Implement `LRUEviction` strategy (200MB limit)
   - T021: Implement cache key generation utility
   - T022: Implement size estimator (byte calculation)
   - T023: Implement cache validation (detect corruption)

4. **Feature Integration** (12 tasks):
   - T024: Create `CacheProvider` context (app/)
   - T025: Create `cacheStore` (Zustand) with metadata
   - T026: Add cache hooks to `entities/user/` (useCachedUser)
   - T027: Add cache hooks to `entities/brand/` (useCachedBrands, TTL 30min)
   - T028: Add cache hooks to `entities/news/` (useCachedNews, TTL 15min)
   - T029: Add cache hooks to `entities/show/` (useCachedShows)
   - T030: Add cache hooks to `entities/item/` (useCached3DModel)
   - T031: Integrate cache in `pages/home/` (3D scene state)
   - T032: Integrate cache in `pages/brands/` (list with TTL 30min)
   - T033: Integrate cache in `pages/news/` (list with TTL 15min)
   - T034: Integrate cache in `pages/friends/` (list with TTL 1hr)
   - T035: Modify `widgets/TabBar/` for cache-aware navigation

5. **UI Components** (6 tasks) [P]:
   - T036: Create `SkeletonCard` component (token-based colors)
   - T037: Create `SkeletonList` component (token-based colors)
   - T038: Create `SkeletonAvatar` component (token-based colors)
   - T039: Create `LoadingScreen` widget with progress bar
   - T040: Create `OfflineIndicator` widget (network status)
   - T041: Add skeleton screens to all pages

6. **Performance Optimization** (5 tasks):
   - T042: Implement virtual scrolling with `react-window`
   - T043: Implement lazy image loading component
   - T044: Implement parallel data loader (max 6 requests)
   - T045: Add 3D scene caching (Babylon.js serialization)
   - T046: Optimize cache read/write operations (<50ms)

7. **Integration Tests** (5 tasks):
   - T047: Integration test: First load scenario (<3s)
   - T048: Integration test: Tab navigation scenario (<100ms)
   - T049: Integration test: Cache expiration scenario (15min TTL)
   - T050: Integration test: Offline mode scenario
   - T051: Integration test: LRU eviction scenario (200MB)

8. **Polish & Validation** (5 tasks):
   - T052: Performance testing (tab transitions, cache operations)
   - T053: Memory leak testing (cache growth over time)
   - T054: Accessibility audit (skeleton screens, loading indicators)
   - T055: Cross-browser testing (iOS Safari, Android Chrome)
   - T056: Update documentation (README, inline comments)

**Estimated Total**: 56 tasks (some parallel, ~40% can run concurrently)

**Estimated Time**: 
- Setup: 2 hours
- Tests First: 3 hours
- Core Implementation: 8 hours
- Feature Integration: 6 hours
- UI Components: 4 hours
- Performance: 3 hours
- Testing: 4 hours
- Polish: 2 hours
- **Total**: ~32 hours (1 week sprint for 1 developer)

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation

*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

**Validation Checklist (Phase 5)**:
- [ ] All tests pass (unit + integration)
- [ ] Performance targets met (<100ms tabs, <3s first load, <500ms repeat)
- [ ] Cache limit enforced (≤200MB)
- [ ] Offline mode works (all tabs functional)
- [ ] Design tokens used (no hardcoded colors)
- [ ] Accessibility: WCAG 2.1 AA (keyboard navigation, screen readers)
- [ ] Cross-browser testing passed (iOS, Android, Desktop)
- [ ] Memory leak free (run app for 30min, check DevTools)
- [ ] FSD architecture maintained (no violations)
- [ ] No regressions (existing features still work)

## Complexity Tracking

*No constitutional violations - this section is EMPTY*

This feature fully complies with all constitutional principles:
- ✅ FSD architecture maintained (new code in proper layers)
- ✅ TypeScript strict mode (all new code typed)
- ✅ Design tokens only (no hardcoded colors)
- ✅ Test coverage ≥70% (unit + integration tests)
- ✅ No backend changes (existing APIs sufficient)
- ✅ Documentation complete (plan, research, data-model, quickstart, contracts)
- ✅ Performance targets defined and measurable

No simpler alternatives rejected - this is the minimum viable solution for the requirements.

## Progress Tracking

*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [ ] Phase 3: Tasks generated (/tasks command - NEXT STEP)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (no violations detected)
- [x] Post-Design Constitution Check: PASS (design tokens compliant, FSD maintained)
- [x] All NEEDS CLARIFICATION resolved (5 clarifications from /clarify session)
- [x] Complexity deviations documented (NONE - no violations)

**Artifacts Generated**:
- [x] plan.md (this file)
- [x] research.md (technical decisions documented)
- [x] data-model.md (4 entities defined)
- [x] quickstart.md (5 test scenarios)
- [x] contracts/ (3 YAML files: cache-manager, tab-navigation, offline-mode)
- [ ] .cursorrules updated (pending - will run after plan complete)
- [ ] tasks.md (pending - run `/tasks` command next)

---

**NEXT COMMAND**: `/tasks` - Generate detailed task list (56 tasks estimated)

*Implementation Plan created: 2025-10-27*  
*Based on Constitution v1.5.0*  
*Status: ✅ PLANNING COMPLETE - Ready for task generation*
