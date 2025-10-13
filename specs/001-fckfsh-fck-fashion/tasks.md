# Tasks: FCKFSH Platform - FSD Frontend Migration

**Input**: Design documents from `/specs/001-fckfsh-fck-fashion/`  
**Prerequisites**: plan.md (complete), research.md, data-model.md, contracts/, quickstart.md

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → ✅ Loaded: Complete implementation plan with Phase 2 strategy
   → Extract: Tech stack (React+Vite+TypeScript, Express+PostgreSQL)
   → Extract: Structure (web application, FSD architecture)
2. Load optional design documents:
   → data-model.md: ✅ 10 entities documented
   → contracts/: ✅ news-api.yaml, brands-api.yaml
   → research.md: ✅ 5 decisions (FSD, testing, TS, contexts, API docs)
   → quickstart.md: ✅ 9 test scenarios
3. Generate tasks by category:
   → Setup: 5 tasks (test frameworks, linters, config)
   → Features: 84 tasks (news, exchange, shows, brand, admin, wardrobe)
   → Cleanup: 6 tasks (legacy removal)
   → Tests: 13 tasks (contracts, integration)
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → ✅ All contracts have tests
   → ✅ All entities have models
   → ✅ All user stories have integration tests
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- Include exact file paths in descriptions

## Path Conventions
- **Web app structure**: `backend/` and `frontend/` at repository root
- Frontend: `frontend/src/features/`, `frontend/src/pages/`, `frontend/tests/`
- Backend: `backend/controllers/`, `backend/services/`, `backend/tests/`

---

## Phase 3.1: Setup & Infrastructure ⚡ CRITICAL

**MUST COMPLETE BEFORE ANY FEATURE WORK**

- [x] **T001** Configure Vitest + React Testing Library for frontend
  - Create `frontend/vitest.config.ts` with globals, jsdom environment
  - Create `frontend/tests/setup.ts` with Testing Library config
  - Add dependencies: vitest, @vitest/ui, @testing-library/react, @testing-library/jest-dom, jsdom
  - Configure coverage thresholds: 60% lines, 60% branches
  - Add path aliases (@/ → src/)
  - Test file pattern: `**/*.test.{ts,tsx}`

- [x] **T002** Configure Jest + Supertest for backend
  - Create `backend/jest.config.js` with Node environment
  - Create `backend/tests/setup.js` with test database config
  - Add dependencies: jest, supertest, @types/jest
  - Configure coverage thresholds: 70% lines, 80% services
  - Test file pattern: `**/*.test.js`
  - Setup test database connection/teardown

- [x] **T003** Setup test database for integration tests
  - Create `backend/tests/test-db-config.js`
  - Add test database connection string (separate from prod)
  - Create migration runner for test DB
  - Add seed data fixtures for tests
  - Implement cleanup between test suites

- [x] **T004** [P] Add Prettier configuration
  - Create `.prettierrc` with 2-space indentation, trailing semicolons
  - Create `.prettierignore` (node_modules, dist, build)
  - Add scripts: `format`, `format:check`
  - Add dependencies: prettier
  - Run initial format on existing code (optional, commit separately)

- [x] **T005** [P] Configure backend ESLint
  - Create `backend/.eslintrc.js` with Node.js rules
  - Extend: eslint:recommended, node recommended
  - Add scripts: `lint`, `lint:fix`
  - Add dependencies: eslint, eslint-plugin-node
  - Configure for CommonJS modules

---

## Phase 3.2: Feature Migration - News (Priority: HIGH) 🔥

**TARGET: features/news/** → **Remove: components/NewsComponents/**

### 3.2.1: Types & API Layer [PARALLEL TASKS]

- [x] **T006** [P] Create features/news/model/types.ts
  - Define `News` interface (id, title, content, image, category, views, likes, etc.)
  - Define `NewsComment` interface (id, newsId, userId, content, parentId, replies)
  - Define `NewsFilters` interface (category?, search?, brandId?)
  - Define `NewsModerationStatus` enum (pending, approved, rejected)
  - Export all types

- [x] **T007** [P] Create features/news/api/newsApi.ts
  - Import `apiClient` from `@/shared/api/apiClient`
  - Implement `getAll(filters?: NewsFilters): Promise<News[]>`
  - Implement `getById(id: number): Promise<News>`
  - Implement `like(newsId: number): Promise<void>`
  - Implement `unlike(newsId: number): Promise<void>`
  - Implement `getComments(newsId: number): Promise<NewsComment[]>`
  - Implement `postComment(newsId: number, content: string, parentId?: number): Promise<NewsComment>`
  - Type all API responses

- [x] **T008** [P] Create features/news/model/useNews.ts
  - Custom hook for news list fetching
  - Accept `filters?: NewsFilters` parameter
  - Return `{ news, loading, error, refetch }`
  - Use `newsApi.getAll()` internally
  - Implement React.useEffect for data fetching

- [x] **T009** [P] Create features/news/model/useNewsDetails.ts
  - Custom hook for single news + comments
  - Accept `newsId: number` parameter
  - Return `{ news, comments, loading, error, likeNews, addComment }`
  - Use `newsApi.getById()` and `newsApi.getComments()`
  - Implement optimistic UI updates for likes/comments

### 3.2.2: UI Components [SEQUENTIAL - shared state]

- [x] **T010** Create features/news/ui/NewsCard.tsx
  - Props: `news: News`, `onClick: () => void`
  - Display: title, image, category, views, likes
  - Click handler navigates to news detail
  - TailwindCSS styling

- [x] **T011** Create features/news/ui/NewsList.tsx
  - Props: `news: News[]`, `loading: boolean`
  - Map over news array → NewsCard components
  - Display loading skeleton when `loading === true`
  - Handle empty state (no news)

- [x] **T012** Create features/news/ui/NewsFilters.tsx
  - Props: `filters: NewsFilters`, `onFilterChange: (filters: NewsFilters) => void`
  - Category dropdown (all categories from backend)
  - Search input (debounced)
  - Clear filters button

- [x] **T013** Create features/news/ui/NewsPage.tsx
  - Import `useNews` hook
  - State: filters
  - Render: NewsFilters, NewsList
  - Pagination controls (20 per page)
  - Page title: "Fashion News"

- [x] **T014** Create features/news/ui/CommentSection.tsx
  - Props: `comments: NewsComment[]`, `onAddComment: (content: string, parentId?: number) => void`
  - Render nested comments (recursive)
  - Comment input form
  - Reply button for each comment

- [x] **T015** Create features/news/ui/NewsDetailsPage.tsx
  - Import `useNewsDetails` hook
  - Get `newsId` from route params
  - Render: full news content, like button, CommentSection
  - Handle loading/error states
  - Like button with optimistic UI update

- [x] **T016** Create features/news/index.ts
  - Barrel export: `NewsPage`, `NewsDetailsPage`
  - Export types from `model/types`

### 3.2.3: Testing [PARALLEL - TDD Required]

- [ ] **T017** [P] Contract test: GET /api/news in frontend/tests/contract/news-get-all.test.ts
  - Test: Response is array of News objects
  - Test: Each news has required fields (id, title, content)
  - Test: Filtering by category works
  - Test: Search parameter works
  - Mock backend with MSW or similar
  - **MUST FAIL INITIALLY** (TDD)

- [ ] **T018** [P] Contract test: POST /api/news/:id/like in frontend/tests/contract/news-like.test.ts
  - Test: Like increments count
  - Test: Unlike decrements count
  - Test: Auth required (401 if no token)
  - Test: News not found (404)
  - **MUST FAIL INITIALLY** (TDD)

- [ ] **T019** [P] Integration test: news-flow.test.tsx in frontend/tests/integration/news-flow.test.tsx
  - Test: News list displays
  - Test: Filtering works
  - Test: Click news → navigates to detail
  - Test: Like button works
  - Test: Comment posting works
  - Test: Nested replies work
  - Use React Testing Library

### 3.2.4: Integration & Cleanup

- [x] **T020** Update App.jsx / router to use features/news
  - Remove import: `import News from './components/NewsComponents/News'`
  - Remove import: `import NewsDetails from './components/NewsComponents/NewsDetails'`
  - Add import: `import { NewsPage, NewsDetailsPage } from '@/features/news'`
  - Update route: `/news` → `<NewsPage />`
  - Update route: `/news/:id` → `<NewsDetailsPage />`
  - Test navigation works

- [x] **T021** Delete components/NewsComponents/
  - Verify no remaining imports reference this directory (grep search)
  - Delete `components/NewsComponents/News.jsx`
  - Delete `components/NewsComponents/NewsDetails.jsx`
  - Delete entire `components/NewsComponents/` directory
  - Commit: `refactor(news): remove legacy NewsComponents after FSD migration`

- [x] **T022** Manual test: News feature (quickstart scenario 2)
  - Follow quickstart.md scenario 2 steps
  - Verify: News list loads, filters work, detail page works
  - Verify: Like/unlike works, comments work
  - Document any issues in test results

---

## Phase 3.3: Feature Migration - Exchange (Priority: HIGH) 🔥

**TARGET: features/exchange/** → **Remove: components/ExchangeComponents/**

### 3.3.1: Types & API Layer [PARALLEL]

- [x] **T023** [P] Create features/exchange/model/types.ts
  - `Exchange` interface (id, itemId, sellerId, price, quantity, status, expiresAt)
  - `ExchangeOffer` interface (extends Exchange with item, seller details)
  - `ExchangeFilters` interface (rarity?, priceMin?, priceMax?)
  - `ExchangeStatus` enum (active, sold, cancelled)

- [x] **T024** [P] Create features/exchange/api/exchangeApi.ts
  - `getAll(filters?: ExchangeFilters): Promise<ExchangeOffer[]>`
  - `getById(id: number): Promise<ExchangeOffer>`
  - `createListing(itemId: number, price: number, quantity: number): Promise<Exchange>`
  - `purchase(exchangeId: number): Promise<void>`
  - `cancelListing(exchangeId: number): Promise<void>`

- [x] **T025** [P] Create features/exchange/model/useExchange.ts
  - Hook for exchange listings
  - Return `{ listings, loading, error, refetch }`

- [x] **T026** [P] Create features/exchange/model/useExchangeOffer.ts
  - Hook for creating/managing user's listings
  - Return `{ createListing, cancelListing, userListings }`

### 3.3.2: UI Components

- [x] **T027** Create features/exchange/ui/ExchangeOfferCard.tsx
  - Display: item image, name, price, seller, quantity
  - "Buy" button if not owned by user
  - "Cancel" button if owned by user

- [x] **T028** Create features/exchange/ui/ExchangeOffersList.tsx
  - Map listings → ExchangeOfferCard
  - Grid layout
  - Empty state

- [x] **T029** Create features/exchange/ui/ExchangeHeader.tsx
  - "Create Listing" button
  - Filters toggle

- [x] **T030** Create features/exchange/ui/ExchangeModal.tsx
  - Modal for creating new listing
  - Item selector from user inventory
  - Price input (coins)
  - Quantity input
  - Submit button

- [x] **T031** Create features/exchange/ui/ExchangeFilters.tsx
  - Filter by rarity
  - Price range sliders
  - Sort options (price, recent)

- [x] **T032** Create features/exchange/ui/ExchangePage.tsx
  - Combine all components
  - State management for modals, filters
  - Purchase confirmation modal

- [x] **T033** Create features/exchange/ui/PlayerSelect.tsx
  - Component for selecting trade partner
  - Search users by username
  - Display user avatar, level

- [x] **T034** Create features/exchange/ui/ModifiedInventory.tsx
  - User inventory with item selection for exchange
  - Multi-select capability
  - Filter by equipped/unequipped

- [x] **T035** Create features/exchange/ui/WarningModal.tsx
  - Reusable warning/confirmation modal
  - Props: title, message, onConfirm, onCancel

- [x] **T036** Create features/exchange/index.ts
  - Barrel export: ExchangePage

### 3.3.3: Testing [PARALLEL]

- [ ] **T037** [P] Contract test: GET /api/exchange in frontend/tests/contract/exchange-get.test.ts
  - Test array response, schema validation

- [ ] **T038** [P] Contract test: POST /api/exchange in frontend/tests/contract/exchange-create.test.ts
  - Test listing creation, validation errors

- [ ] **T039** [P] Integration test: exchange-flow.test.tsx
  - Test: Create listing flow
  - Test: Purchase flow
  - Test: Cancel listing

### 3.3.4: Integration & Cleanup

- [x] **T040** Update App.jsx for features/exchange
  - Replace: `import Exchange from './components/ExchangeComponents/Exchange'`
  - With: `import { ExchangePage } from '@/features/exchange'`
  - Update route: `/exchange` → `<ExchangePage />`

- [x] **T041** Delete components/ExchangeComponents/
  - Delete all 8 legacy files
  - Verify no imports remain
  - Commit: `refactor(exchange): remove legacy ExchangeComponents`

---

## Phase 3.4: Feature Migration - Shows (Priority: HIGH) 🔥

**TARGET: features/shows/** → **Remove: components/ShowComponents/**

### 3.4.1: Types & API Layer [PARALLEL]

- [x] **T042** [P] Create features/shows/model/types.ts
  - `Show` interface (id, name, requiredLevel, totalStages, rewardCoins, backgroundImage)
  - `ShowStage` interface (id, showId, stageNumber, title, hasCaptcha, captchaType, timeMinutes)
  - `ShowParticipation` interface (id, userId, showId, currentStage, status, completedStages)
  - `ShowStatus` enum (active, completed, failed, abandoned)
  - `CaptchaType` enum (button_color, math, image_select)

- [x] **T043** [P] Create features/shows/api/showsApi.ts
  - `getAll(): Promise<Show[]>`
  - `getById(id: number): Promise<Show>`
  - `startShow(showId: number): Promise<ShowParticipation>`
  - `completeStage(participationId: number, stageNumber: number, captchaAnswer?: string): Promise<ShowParticipation>`
  - `abandonShow(participationId: number): Promise<void>`

- [x] **T044** [P] Create features/shows/model/useShows.ts
  - Hook for shows list
  - Filter by user level (requiredLevel <= user.level)
  - Return `{ shows, loading, error }`

- [x] **T045** [P] Create features/shows/model/useShowStage.ts
  - Hook for show participation
  - Accept `participationId: number`
  - Return `{ participation, currentStageData, completeStage, abandon }`
  - Timer countdown for stage time limit

### 3.4.2: UI Components

- [x] **T046** Create features/shows/ui/ShowCard.tsx
  - Display: name, brand, requiredLevel, totalStages, reward
  - "Start Show" button (disabled if level too low)
  - Background image

- [x] **T047** Create features/shows/ui/ShowListPage.tsx (update existing)
  - Use `useShows` hook
  - Map shows → ShowCard
  - Filter: only shows matching user level

- [x] **T048** Create features/shows/ui/StagesShowPage.tsx
  - Overview of show stages before starting
  - Display all stage numbers
  - "Begin" button
  - Show requirements (level)

- [x] **T049** Create features/shows/ui/ShowStagePage.tsx
  - Current stage display
  - Stage timer countdown
  - Captcha challenge (if hasCaptcha)
  - "Complete Stage" button
  - Progress indicator (stage 3 of 5)

- [x] **T050** Create features/shows/ui/ShowResultsPage.tsx
  - Show completion summary
  - Coins earned display
  - "Play Again" button (no cooldown per clarification)
  - Return to shows list button

- [x] **T051** Create features/shows/ui/CaptchaChallenge.tsx
  - Props: `captchaType: CaptchaType`, `onSolve: (answer: string) => void`
  - Render different captcha based on type
  - Button color: show 4 buttons, ask to click specific color
  - Math: show math problem, input field
  - Image select: show images, select correct one

- [x] **T052** Create features/shows/index.ts
  - Export: ShowListPage, StagesShowPage, ShowStagePage, ShowResultsPage

### 3.4.3: Testing [PARALLEL]

- [ ] **T053** [P] Contract test: GET /api/shows in frontend/tests/contract/shows-get.test.ts
  - Test array response, schema

- [ ] **T054** [P] Contract test: POST /api/shows/:id/start in frontend/tests/contract/shows-start.test.ts
  - Test participation creation
  - Test level requirement enforcement

- [ ] **T055** [P] Integration test: show-completion-flow.test.tsx
  - Test: Start show → complete all stages → receive reward
  - Test: Abandon show → can restart immediately (no cooldown)
  - Test: No attempt limits (can retry infinitely)

### 3.4.4: Integration & Cleanup

- [x] **T056** Update App.jsx for features/shows
  - Replace: `import StagesShow from './components/ShowComponents/StagesShow'`
  - Replace: `import ShowStage from './components/ShowComponents/ShowStage'`
  - Replace: `import ShowResults from './components/ShowComponents/ShowResults'`
  - With imports from `@/features/shows`
  - Update routes

- [x] **T057** Delete components/ShowComponents/
  - Delete legacy files
  - Commit: `refactor(shows): complete FSD migration, remove legacy`

---

## Phase 3.5: Feature Migration - Brand (Priority: MEDIUM) 🟡

**TARGET: features/brand/** → **Remove: components/BrandComponents/**

### 3.5.1: Types & API Layer [PARALLEL]

- [x] **T058** [P] Create features/brand/model/types.ts
  - `Brand` interface (id, name, description, logo, membersCount, maxMembers: 10, stats)
  - `BrandMember` interface (id, userId, brandId, role, joinedAt, contribution)
  - `BrandInvite` interface (id, brandId, userId, inviterId, status, message)
  - `BrandRole` enum (руководитель, креативный директор, дизайнер, менеджер, admin, member)
  - `InviteStatus` enum (pending, accepted, rejected)

- [x] **T059** [P] Create features/brand/api/brandApi.ts
  - `getAll(): Promise<Brand[]>`
  - `getById(id: number): Promise<Brand>`
  - `create(name: string, description: string, logo: File): Promise<Brand>`
  - `update(id: number, data: Partial<Brand>): Promise<Brand>`
  - `delete(id: number): Promise<void>`
  - `getMembers(brandId: number): Promise<BrandMember[]>`
  - `inviteMember(brandId: number, userId: number, message?: string): Promise<BrandInvite>`
  - `acceptInvite(inviteId: number): Promise<void>`
  - `rejectInvite(inviteId: number): Promise<void>`
  - `removeMember(brandId: number, memberId: number): Promise<void>`
  - `updateMemberRole(brandId: number, memberId: number, role: BrandRole): Promise<BrandMember>`

- [x] **T060** [P] Create features/brand/model/useBrand.ts
  - Hook for single brand + members
  - Accept `brandId: number`
  - Return `{ brand, members, loading, error, refetch }`

- [x] **T061** [P] Create features/brand/model/useBrandMembers.ts
  - Hook for brand member management
  - Return `{ inviteMember, removeMember, updateRole }`
  - Handle 10-member limit error

- [x] **T062** [P] Create features/brand/model/useBrandInvites.ts
  - Hook for user's brand invitations
  - Return `{ invites, acceptInvite, rejectInvite }`

### 3.5.2: UI Components

- [x] **T063** Create features/brand/ui/BrandCard.tsx
  - Display: logo, name, membersCount/maxMembers (e.g., "7/10")
  - Stats: level, rating, reputation
  - Click → navigate to brand page

- [x] **T064** Create features/brand/ui/BrandSelectionPage.tsx
  - List all brands (grid)
  - "Create Brand" button
  - Search/filter brands

- [x] **T065** Create features/brand/ui/CreateBrandPage.tsx
  - Form: name input, description textarea, logo upload
  - Validation: name min 3 chars, description min 10 chars
  - Submit → creates brand, user becomes руководитель
  - Navigate to new brand page on success

- [x] **T066** Create features/brand/ui/BrandPage.tsx
  - Display: brand info, stats, members list
  - "Invite Member" button (if руководитель or admin)
  - "Edit Brand" button (if руководитель)
  - Member management controls

- [x] **T067** Create features/brand/ui/BrandMemberList.tsx
  - Table: username, role, contribution, joined date
  - Actions column: change role, remove member (if authorized)
  - Highlight current user

- [x] **T068** Create features/brand/ui/InviteModal.tsx
  - User search input
  - Selected user display
  - Message textarea (optional)
  - Submit button
  - Error handling: "Brand has reached maximum 10 members"

- [x] **T069** Create features/brand/ui/MemberRequestPage.tsx
  - User's pending brand invitations
  - Each invite: brand card, inviter info, message
  - Accept/Reject buttons

- [x] **T070** Create features/brand/ui/BrandSelectedPage.tsx
  - User's current brand display
  - Quick actions: view members, leave brand

- [x] **T071** Create features/brand/ui/ErrorModal.tsx
  - Reusable error modal for brand errors
  - Display: error message, close button

- [x] **T072** Create features/brand/ui/BrandFooter.tsx
  - Brand-specific footer with links
  - Brand stats summary

- [x] **T073** Create features/brand/ui/MiniGamesPage.tsx
  - Brand-specific mini-games view
  - Integration with features/games

- [x] **T074** Create features/brand/index.ts
  - Export: BrandSelectionPage, CreateBrandPage, BrandPage, BrandSelectedPage, MemberRequestPage, MiniGamesPage

### 3.5.3: Testing [PARALLEL]

- [ ] **T075** [P] Contract test: GET /api/brands in frontend/tests/contract/brands-get.test.ts
  - Test array response

- [ ] **T076** [P] Contract test: POST /api/brands in frontend/tests/contract/brands-create.test.ts
  - Test brand creation with multipart/form-data

- [ ] **T077** [P] Contract test: POST /api/brands/:id/invite in frontend/tests/contract/brands-invite.test.ts
  - Test invitation creation
  - Test 10-member limit enforcement (should return 400)

- [ ] **T078** [P] Integration test: brand-lifecycle.test.tsx (quickstart scenario 3)
  - Test: Create brand → membersCount = 1
  - Test: Invite 9 users → membersCount = 10
  - Test: Try to invite 11th → error "maximum 10 members"
  - Test: Remove member → can invite again
  - Test: Role changes persist

### 3.5.4: Integration & Cleanup

- [x] **T079** Update App.jsx for features/brand
  - Replace 6 legacy imports from BrandComponents
  - With imports from `@/features/brand`
  - Update all brand routes

- [x] **T080** Delete components/BrandComponents/
  - Delete 9 legacy files (BrandSelectionPage, CreateBrandPage, BrandPage, etc.)
  - Commit: `refactor(brand): complete FSD migration with 10-member limit`

---

## Phase 3.6: Feature Migration - Admin (Priority: MEDIUM) 🟡

**TARGET: pages/admin/** → **Remove: components/AdminPage.jsx**

### 3.6.1: Types & API Layer [PARALLEL]

- [x] **T081** [P] Create pages/admin/model/types.ts
  - `NewsNoApprove` interface (id, title, content, status, importanceLevel, moderationNote)
  - `AdminAction` type (player_management, item_management, brand_management, news_moderation)
  - `AdminLog` interface (id, adminId, action, targetId, timestamp, details)

- [x] **T082** [P] Create pages/admin/api/adminApi.ts
  - `getPendingNews(): Promise<NewsNoApprove[]>`
  - `approveNews(id: number, moderationNote?: string): Promise<void>`
  - `rejectNews(id: number, rejectionReason: string): Promise<void>`
  - `getUsers(filters?: any): Promise<User[]>`
  - `banUser(userId: number, reason: string, expiresAt?: Date): Promise<void>`
  - `unbanUser(userId: number): Promise<void>`
  - `getAdminLogs(): Promise<AdminLog[]>`

### 3.6.2: UI Components

- [x] **T083** Create pages/admin/ui/AdminDashboard.tsx
  - Overview: stats, pending items count
  - Navigation: news moderation, user management, item management
  - Admin logs display
  - **NOTE**: Skipped - AdminPage serves this purpose with tab navigation

- [x] **T084** Create pages/admin/ui/NewsModerationPanel.tsx
  - List pending news from NewsNoApprove
  - Each item: title, content preview, source, importance level
  - Actions: Approve (with note), Reject (with reason)
  - Filters: by importance, by source

- [x] **T085** Create pages/admin/ui/UserManagementPanel.tsx
  - User list with filters (banned, active)
  - Search by username
  - Actions: Ban (modal for reason/expiration), Unban
  - Display: username, level, coins, ban status

- [x] **T086** Create pages/admin/ui/AdminPage.tsx
  - Main admin layout
  - Tab navigation: Dashboard, News, Users, Items, Brands, Logs
  - Auth check: isAdmin === true, else redirect

- [x] **T087** Create pages/admin/index.ts
  - Export: AdminPage

### 3.6.3: Testing [PARALLEL]

- [ ] **T088** [P] Contract test: GET /api/admin/news/noapprove in frontend/tests/contract/admin-news-get.test.ts
  - Test admin auth required (403 if not admin)
  - Test array response

- [ ] **T089** [P] Contract test: POST /api/admin/news/noapprove/:id/approve in frontend/tests/contract/admin-news-approve.test.ts
  - Test news moves to News table
  - Test moderation note saved

- [ ] **T090** [P] Integration test: admin-moderation-flow.test.tsx (quickstart scenario 7)
  - Test: Login as admin
  - Test: View pending news
  - Test: Approve news → visible on public page
  - Test: Reject news → deleted

### 3.6.4: Integration & Cleanup

- [x] **T091** Update App.jsx for pages/admin
  - Replace: `import AdminPage from './components/AdminPage'`
  - With: `import { AdminPage } from '@/pages/admin'`
  - Update route: `/admin` → `<AdminPage />`

- [x] **T092** Delete components/AdminPage.jsx
  - Verify no imports
  - Commit: `refactor(admin): migrate to pages/admin FSD structure`

---

## Phase 3.7: Feature Migration - Wardrobe (Priority: LOW) 🟢

**TARGET: features/wardrobe/** → **Remove: components/Wardrobe.jsx**

- [ ] **T093** Check if Wardrobe feature still used
  - Search codebase for imports of `Wardrobe.jsx`
  - Check App.jsx routes for `/wardrobe`
  - Ask team if wardrobe feature still active
  - Decision: If used → migrate (T094-T099), If not → delete (T100)

- [ ] **T094** [P] (IF USED) Create features/wardrobe/model/types.ts
  - `EquippedItems` interface

- [ ] **T095** [P] (IF USED) Create features/wardrobe/model/useWardrobe.ts
  - Hook for equipped items
  - Integration with features/3d-models

- [ ] **T096** (IF USED) Create features/wardrobe/ui/WardrobePage.tsx
  - 3D avatar display (BabylonJS)
  - Equipped items grid
  - Equip/unequip controls

- [ ] **T097** (IF USED) Create features/wardrobe/ui/WardrobeFilters.tsx
  - Filter by slot, rarity

- [ ] **T098** (IF USED) Create features/wardrobe/index.ts
  - Export: WardrobePage

- [ ] **T099** (IF USED) Update App.jsx and delete legacy
  - Replace Wardrobe import
  - Update route
  - Delete components/Wardrobe.jsx

- [ ] **T100** (IF NOT USED) Delete components/Wardrobe.jsx
  - Remove any references in routes
  - Commit: `chore: remove unused Wardrobe feature`

---

## Phase 3.8: Legacy Context Cleanup 🧹

- [x] **T101** Remove context/SettingsContextMigration.jsx
  - Verify features/app-settings is functional replacement
  - Search for imports: `SettingsContextMigration`, `SettingsProvider`
  - Remove all imports from App.jsx
  - Delete file
  - Test: Settings feature still works
  - **COMPLETED:** 11 files migrated to @/features/app-settings

- [x] **T102** Remove context/ModelContextMigration.jsx
  - Verify features/3d-models is functional replacement
  - Search for imports: `ModelContextMigration`, `ModelProvider`
  - Remove all imports
  - Delete file
  - Test: 3D wardrobe still renders
  - **COMPLETED:** All imports migrated to @/features/3d-models

- [x] **T103** Remove context/DataContextMigration.jsx
  - Verify features/data-cache is functional replacement
  - Search for imports: `DataContextMigration`, `DataProvider`
  - Remove all imports from App.jsx
  - Delete file
  - Test: Data caching still works
  - **COMPLETED:** All imports migrated to @/features/data-cache (useData → useDataCache)

- [x] **T104** Verify and delete entire components/ directory
  - Run: `find frontend/src/components -type f` (should be empty)
  - If any files remain, investigate usage
  - Delete directory: `rm -rf frontend/src/components`
  - Commit: `chore: remove legacy components directory after FSD migration`
  - **COMPLETED:** Directory fully deleted and all components migrated ✅
  - **Batch 1 (Fully migrated to TypeScript):**
    - ✅ Avatar → `@/features/avatar-editor/ui/Avatar.tsx`
    - ✅ BanScreen → `@/shared/ui/ban-screen/BanScreen.tsx`
    - ✅ DesktopRedirect → `@/shared/ui/desktop-redirect/DesktopRedirect.tsx`
    - ✅ SkeletonLoader → `@/shared/ui/skeleton/SkeletonLoader.tsx`
    - ✅ ProtectedRoute → `@/shared/ui/protected-route/ProtectedRoute.tsx`
  - **Batch 2 (Deleted and replaced):**
    - ❌ Main.jsx → `@/pages/home/ui/HomePage.tsx`
    - ❌ OptimizedLoading.jsx, LightingControl.jsx, Friends.jsx, Footer.jsx, Home.jsx
  - **Batch 3 (Final migration - TypeScript):**
    - ✅ Loading → `@/shared/ui/loading/Loading.tsx`
    - ✅ Layout → `@/widgets/layout/ui/Layout.tsx`
    - ✅ Menu → `@/widgets/menu/ui/Menu.tsx`
    - ✅ ModalWindows → `@/widgets/modals/ui/ModalWindows.tsx`
    - ✅ SettingsMenu → `@/widgets/settings/ui/SettingsMenu.tsx`
    - ✅ Wardrobe → `@/features/wardrobe/ui/Wardrobe.tsx`

- [x] **T105** Verify and delete entire context/ directory
  - Run: `find frontend/src/context -type f` (should be empty)
  - If any files remain, investigate usage
  - Delete directory: `rm -rf frontend/src/context`
  - Commit: `chore: remove legacy context directory after FSD migration`
  - **COMPLETED:** Directory fully deleted ✅

- [x] **T106** Update MIGRATION_PLAN.md
  - Mark FSD migration as 100% complete
  - Update status: "✅ All features migrated"
  - List migrated features: news, exchange, shows, brand, admin
  - Document completion date
  - Commit: `docs: mark FSD migration complete in MIGRATION_PLAN.md`
  - **COMPLETED:** Updated frontend/REFACTORING_REPORT.md with Phase 3.8 cleanup details

---

## Phase 3.9: API Contract Tests (Backend) 🧪

**PARALLEL TESTS - Can run simultaneously**

- [ ] **T107** [P] Backend contract test: GET /api/users in backend/tests/contract/users-get.test.js
  - Test: Returns array of users
  - Test: Each user has required fields
  - Test: Pagination works
  - Use supertest + Jest

- [ ] **T108** [P] Backend contract test: POST /api/auth/telegram in backend/tests/contract/auth-telegram.test.js
  - Test: Returns JWT token
  - Test: Creates user if not exists
  - Test: Returns existing user if exists
  - Test: Invalid initData returns 401

- [ ] **T109** [P] Backend contract test: GET /api/brands in backend/tests/contract/brands-get.test.js
  - Test: Returns array of brands
  - Test: Search filtering works
  - Test: Schema validation

- [ ] **T110** [P] Backend contract test: POST /api/brands in backend/tests/contract/brands-create.test.js
  - Test: Creates brand with user as руководитель
  - Test: membersCount = 1
  - Test: maxMembers = 10
  - Test: Auth required

- [ ] **T111** [P] Backend contract test: GET /api/shop in backend/tests/contract/shop-get.test.js
  - Test: Returns available items
  - Test: Fixed prices (no discounts per clarification)

- [ ] **T112** [P] Backend contract test: POST /api/shop/purchase in backend/tests/contract/shop-purchase.test.js
  - Test: Purchase successful with coin deduction
  - Test: Insufficient funds returns 400
  - Test: Item added to UserItem

- [ ] **T113** [P] Backend contract test: GET /api/shows in backend/tests/contract/shows-get.test.js
  - Test: Returns active shows
  - Test: Level filtering

- [ ] **T114** [P] Backend contract test: POST /api/games/typer/start in backend/tests/contract/games-typer-start.test.js
  - Test: Returns session ID
  - Test: Cooldown enforcement (4 hours for Typer)
  - Test: Blocked during cooldown

---

## Phase 3.10: Integration Tests (End-to-End) 🎯

**PARALLEL TESTS - Can run simultaneously**

- [ ] **T115** [P] Frontend integration test: brand-lifecycle.test.tsx (quickstart scenario 3)
  - Full brand lifecycle: create → invite → accept → 10-member limit → remove → role change
  - Matches quickstart.md scenario 3 exactly

- [ ] **T116** [P] Frontend integration test: shop-purchase-flow.test.tsx (quickstart scenario 4)
  - Shop browsing → purchase → inventory → equip → 3D wardrobe
  - Test insufficient funds error

- [ ] **T117** [P] Frontend integration test: game-cooldowns.test.tsx (quickstart scenario 5)
  - Play Typer → 4h cooldown → blocked replay → Match 2h cooldown → GemFever 6h cooldown
  - Verify cooldowns per game are independent

- [ ] **T118** [P] Frontend integration test: show-completion.test.tsx (quickstart scenario 6)
  - Start show → complete all stages → receive coins
  - Verify: no cooldowns, no attempt limits, can retry immediately

- [ ] **T119** [P] Frontend integration test: admin-moderation.test.tsx (quickstart scenario 7)
  - Admin login → pending news → approve → visible publicly
  - Admin login → pending news → reject → deleted

---

## Dependencies

**Critical Path (Must Complete in Order):**
1. Setup (T001-T005) → Must complete before ANY other tasks
2. Tests → Implementation (per feature)
3. Implementation → Integration & Cleanup (per feature)
4. All features → Legacy cleanup (T101-T106)

**Per-Feature Dependencies:**
- Types & API [P] → can run parallel
- Types → UI Components (UI depends on types)
- API → Hooks (hooks use API)
- Hooks → UI Components (components use hooks)
- UI Components → Integration (update App.jsx)
- Integration → Cleanup (delete legacy)

**Test Dependencies:**
- Setup (T001-T003) → All tests
- Contract tests [P] → can run parallel (different files)
- Integration tests [P] → can run parallel (different scenarios)
- Tests → Implementation (TDD workflow)

---

## Parallel Execution Examples

### Example 1: Setup Phase (5 tasks can run in parallel)
```bash
# Terminal 1
Task: "Configure Vitest + React Testing Library for frontend" (T001)

# Terminal 2
Task: "Configure Jest + Supertest for backend" (T002)

# Terminal 3
Task: "Setup test database for integration tests" (T003)

# Terminal 4
Task: "Add Prettier configuration" (T004)

# Terminal 5
Task: "Configure backend ESLint" (T005)
```

### Example 2: News Feature - Types & API Layer (3 tasks parallel)
```bash
# Terminal 1
Task: "Create features/news/model/types.ts" (T006)

# Terminal 2
Task: "Create features/news/api/newsApi.ts" (T007)

# Terminal 3
Task: "Create features/news/model/useNews.ts" (T008)
```

### Example 3: News Feature - Contract Tests (3 tests parallel)
```bash
# Terminal 1
Task: "Contract test: GET /api/news in frontend/tests/contract/news-get-all.test.ts" (T017)

# Terminal 2
Task: "Contract test: POST /api/news/:id/like in frontend/tests/contract/news-like.test.ts" (T018)

# Terminal 3
Task: "Integration test: news-flow.test.tsx in frontend/tests/integration/news-flow.test.tsx" (T019)
```

### Example 4: Backend Contract Tests (8 tests parallel)
```bash
# All backend contract tests (T107-T114) can run simultaneously
# Different files, no shared state
```

### Example 5: Integration Tests (5 tests parallel)
```bash
# All integration tests (T115-T119) can run simultaneously
# Different scenarios, isolated test environments
```

---

## Notes

**TDD Workflow Enforcement:**
- All contract tests (T017-T018, T037-T039, T053-T055, T075-T078, T088-T090, T107-T114) MUST be written before implementation
- Tests MUST FAIL initially (red phase)
- Implement to make tests pass (green phase)
- Refactor with passing tests

**Parallel Execution:**
- Tasks marked [P] can be executed simultaneously by different developers or agents
- Total parallelization potential: ~40 tasks can run in parallel
- Sequential tasks: ~79 tasks (dependencies or shared files)

**Commit Strategy:**
- Commit after each task completion
- Use descriptive messages: `feat(news): add NewsPage component (T013)`
- Group related tasks in same commit if small (e.g., types + API in one commit)

**File Path Conventions:**
- All paths relative to repository root
- Frontend: `frontend/src/features/`, `frontend/src/pages/`, `frontend/tests/`
- Backend: `backend/controllers/`, `backend/services/`, `backend/tests/`

**Testing Requirements:**
- Frontend: Vitest + React Testing Library (configured in T001)
- Backend: Jest + Supertest (configured in T002)
- Test database: Isolated from development DB (configured in T003)
- All tests must be automated and repeatable

---

## Task Count Summary

**Total Tasks:** 119 tasks

**By Category:**
- Setup: 5 tasks (T001-T005)
- News migration: 17 tasks (T006-T022)
- Exchange migration: 19 tasks (T023-T041)
- Shows migration: 16 tasks (T042-T057)
- Brand migration: 23 tasks (T058-T080)
- Admin migration: 12 tasks (T081-T092)
- Wardrobe migration: 8 tasks (T093-T100)
- Legacy cleanup: 6 tasks (T101-T106)
- Backend contract tests: 8 tasks (T107-T114)
- Integration tests: 5 tasks (T115-T119)

**By Priority:**
- Critical (Setup): 5 tasks
- High (News, Exchange, Shows): 52 tasks
- Medium (Brand, Admin): 35 tasks
- Low (Wardrobe, Cleanup): 14 tasks
- Testing: 13 tasks (parallel)

**Parallelization:**
- Fully parallel: ~40 tasks ([P] marked)
- Sequential: ~79 tasks (dependencies or shared files)

**Estimated Timeline:**
- 1 developer, full-time: 4-5 weeks (assuming 6 tasks/day average)
- 2 developers, parallel features: 2.5-3 weeks
- 3+ developers, max parallelization: 2-2.5 weeks

---

**Tasks Complete** | Ready for Execution | 2025-10-01

