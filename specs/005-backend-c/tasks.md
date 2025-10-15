# Tasks: Backend Architecture - Modular Monolith Transition

**Input**: Design documents from `C:\Users\h8glitz\fckfsh-app\specs\005-backend-c\`
**Prerequisites**: plan.md, research.md, data-model.md, quickstart.md

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → ✅ LOADED: Modular monolith migration plan
2. Load optional design documents:
   → ✅ data-model.md: 12 modules with dependency graph
   → ✅ research.md: Best practices and decisions
   → ✅ quickstart.md: Migration validation scenarios
   → N/A contracts/: No API contracts (internal refactoring only)
3. Generate tasks by category:
   → Setup: Directory structure, shared module, documentation
   → Phase 1: Database module migration (foundation)
   → Phase 2: Core modules (Auth, User, File Storage)
   → Phase 3: Business modules (Brand, Item, Shop, News, Show, Exchange)
   → Phase 4: Admin module
   → Cleanup: Remove old directories, final validation
4. Apply task rules:
   → Different modules = mark [P] for parallel
   → Same module migration = sequential
   → Tests after each module deployment
5. Number tasks sequentially (T001, T002...)
6. Generate dependency graph
7. Create parallel execution examples
8. Validate task completeness:
   → All 12 modules have migration tasks
   → All phases have validation tests
   → Deployment tasks included
9. Return: SUCCESS (tasks ready for execution)
```

## Format: `[ID] [P?] Description`
- **[P]**: Can run in parallel (different files/modules, no dependencies)
- Include exact file paths in descriptions
- Mark module migration completion points

## Path Conventions
- Backend only: `backend/modules/`, `backend/tests/`
- Frontend unchanged (FSD structure maintained)
- All paths relative to repository root

---

## Phase 0: Setup & Preparation

### Setup Tasks
- [ ] **T001** Create backup of current codebase and database before migration begins
- [ ] **T002** Create `backend/modules/` directory structure at repository root
- [ ] **T003** Create `backend/docs/MODULAR_MONOLITH_GUIDE.md` documenting module structure and conventions
- [ ] **T004** [P] Create module structure template script in `backend/scripts/create-module.js`

**Dependencies**: None (foundation tasks)

---

## Phase 1: Foundation Modules (Database + Shared)

### T005-T015: Database Module Migration (CRITICAL PATH)

- [ ] **T005** Create `backend/modules/database/` directory structure with subdirectories: `models/`, `migrations/`, `config/`
- [ ] **T006** [P] Move all files from `backend/models/` to `backend/modules/database/models/` (User.js, Brand.js, Item.js, etc. - 20+ models)
- [ ] **T007** [P] Move all files from `backend/migrations/` to `backend/modules/database/migrations/`
- [ ] **T008** [P] Move `backend/config/db.js` and `backend/config/config.json` to `backend/modules/database/config/`
- [ ] **T009** Update `backend/modules/database/models/index.js` to use new config path `../config/config.json`
- [ ] **T010** Create `backend/modules/database/index.js` public interface exporting all models and sequelize instance (see data-model.md for export structure)
- [ ] **T011** Create `backend/modules/database/README.md` documenting Database module structure and usage
- [ ] **T012** Update `backend/server.js` to import database from `./modules/database` instead of `./models`
- [ ] **T013** Run integration tests to verify Database module works correctly (`npm test`)
- [ ] **T014** Update all controllers in `backend/controllers/` to import models from `../modules/database` instead of `../models`
- [ ] **T015** Commit Database module migration with message: `feat(architecture): migrate Database module (Phase 1)`

**Dependencies**: T001-T004 (setup) must complete first
**Validation**: Integration tests must pass after T013
**Deployment Gate**: T015 creates deployable commit

---

### T016-T022: Shared Module Migration

- [ ] **T016** Create `backend/modules/shared/` directory structure with subdirectories: `middlewares/`, `utils/`, `constants/`
- [ ] **T017** [P] Move all files from `backend/middlewares/` to `backend/modules/shared/middlewares/`
- [ ] **T018** [P] Move all files from `backend/utils/` to `backend/modules/shared/utils/`
- [ ] **T019** [P] Move all files from `backend/constants/` to `backend/modules/shared/constants/`
- [ ] **T020** Create `backend/modules/shared/index.js` public interface exporting middleware, utils, constants (see data-model.md)
- [ ] **T021** Create `backend/modules/shared/README.md` documenting Shared module structure
- [ ] **T022** Update all imports across controllers/services to use `../modules/shared` instead of `../middlewares`, `../utils`, `../constants`

**Dependencies**: Can run in parallel with T005-T015 (different files)
**Validation**: Verify imports work correctly

---

### T023: Phase 1 Validation

- [ ] **T023** Run full integration test suite and verify all tests pass with Database + Shared modules migrated (`npm test`)

**Dependencies**: T015 (Database) and T022 (Shared) must complete
**Gate**: All tests must pass before Phase 2 begins

---

## Phase 2: Core Service Modules (Auth, User, File Storage)

### T024-T034: Auth Module Migration

- [ ] **T024** Create `backend/modules/auth/` directory structure: `controllers/`, `services/`, `routes/`, `validation/`, `tests/`
- [ ] **T025** [P] Move `backend/controllers/authController.js` to `backend/modules/auth/controllers/authController.js`
- [ ] **T026** [P] Extract auth logic from controllers into `backend/modules/auth/services/authService.js` (JWT generation, Telegram OAuth, session handling)
- [ ] **T027** [P] Move `backend/routes/authRoutes.js` to `backend/modules/auth/routes/authRoutes.js`
- [ ] **T028** Create `backend/modules/auth/validation/authValidation.js` for input validation (login, register, token refresh)
- [ ] **T029** Create `backend/modules/auth/index.js` public interface exporting: login, logout, verifyToken, refreshToken, telegramAuth, routes
- [ ] **T030** Update `backend/modules/auth/controllers/authController.js` to import from database module and shared module
- [ ] **T031** Update `backend/server.js` to load Auth module and register routes: `app.use('/api/auth', require('./modules/auth').routes)`
- [ ] **T032** Create `backend/modules/auth/tests/auth.integration.test.js` testing login, logout, token verification
- [ ] **T033** Run integration tests for Auth module (`npm test -- auth`)
- [ ] **T034** Create `backend/modules/auth/README.md` and commit: `feat(architecture): migrate Auth module (Phase 2a)`

**Dependencies**: T023 (Phase 1 complete)
**Validation**: T033 integration tests must pass
**Deployment Gate**: T034

---

### T035-T046: User Module Migration

- [ ] **T035** Create `backend/modules/user/` directory structure: `controllers/`, `services/`, `routes/`, `validation/`, `tests/`
- [ ] **T036** [P] Move `backend/controllers/userController.js` to `backend/modules/user/controllers/userController.js`
- [ ] **T037** [P] Move `backend/controllers/userItemController.js` to `backend/modules/user/controllers/userItemController.js`
- [ ] **T038** [P] Create `backend/modules/user/services/userService.js` extracting user management logic
- [ ] **T039** [P] Create `backend/modules/user/services/userBalanceService.js` extracting balance operations
- [ ] **T040** [P] Create `backend/modules/user/services/referralService.js` extracting referral logic
- [ ] **T041** [P] Move `backend/routes/userRoutes.js` to `backend/modules/user/routes/userRoutes.js`
- [ ] **T042** [P] Move `backend/routes/userItemRoutes.js` to `backend/modules/user/routes/userItemRoutes.js`
- [ ] **T043** [P] Move `backend/routes/referralRoutes.js` to `backend/modules/user/routes/referralRoutes.js`
- [ ] **T044** Create `backend/modules/user/index.js` public interface exporting: getUser, updateUser, getUserBalance, deductBalance, addBalance, banUser, getReferrals, routes
- [ ] **T045** Update `backend/server.js` to load User module and register routes
- [ ] **T046** Create `backend/modules/user/tests/user.integration.test.js`, run tests, create README.md, commit: `feat(architecture): migrate User module (Phase 2b)`

**Dependencies**: T034 (Auth module complete) - User depends on Auth for authentication
**Validation**: Integration tests must pass
**Deployment Gate**: T046

---

### T047-T058: File Storage Module Migration

- [ ] **T047** Create `backend/modules/file-storage/` directory structure: `controllers/`, `services/`, `routes/`, `config/`, `tests/`
- [ ] **T048** [P] Move `backend/controllers/fileController.js` to `backend/modules/file-storage/controllers/fileController.js`
- [ ] **T049** [P] Move `backend/controllers/migrationController.js` to `backend/modules/file-storage/controllers/migrationController.js`
- [ ] **T050** [P] Move `backend/services/storage/S3StorageService.js` to `backend/modules/file-storage/services/S3StorageService.js`
- [ ] **T051** [P] Move `backend/services/storage/FileQueueService.js` to `backend/modules/file-storage/services/FileQueueService.js`
- [ ] **T052** [P] Move `backend/services/storage/MigrationService.js` to `backend/modules/file-storage/services/MigrationService.js`
- [ ] **T053** [P] Move `backend/routes/fileRoutes.js` to `backend/modules/file-storage/routes/fileRoutes.js`
- [ ] **T054** [P] Move `backend/routes/migrationRoutes.js` to `backend/modules/file-storage/routes/migrationRoutes.js`
- [ ] **T055** [P] Move `backend/config/s3Config.js` to `backend/modules/file-storage/config/s3Config.js`
- [ ] **T056** Create `backend/modules/file-storage/index.js` public interface exporting: uploadFile, getPresignedUrl, getPresignedUrls, deleteFile, routes, migrationRoutes
- [ ] **T057** Update `backend/server.js` to load File Storage module and register routes
- [ ] **T058** Create tests, README.md, commit: `feat(architecture): migrate File Storage module (Phase 2c)`

**Dependencies**: T023 (Database complete) - File Storage depends on Database for file metadata
**Validation**: S3 operations must work correctly
**Deployment Gate**: T058

---

### T059: Phase 2 Validation

- [ ] **T059** Run full integration test suite with Database + Shared + Auth + User + File Storage modules migrated (`npm test`)

**Dependencies**: T034 (Auth), T046 (User), T058 (File Storage) complete
**Gate**: All tests must pass, verify hybrid state (5/12 modules modular, 7 still layered)

---

## Phase 3: Business Domain Modules

### T060-T071: Brand Module Migration

- [ ] **T060** Create `backend/modules/brand/` directory structure: `controllers/`, `services/`, `routes/`, `validation/`, `tests/`
- [ ] **T061** [P] Move `backend/controllers/brand/brandController.js` to `backend/modules/brand/controllers/brandController.js`
- [ ] **T062** [P] Move `backend/controllers/brand/brandMemberController.js` to `backend/modules/brand/controllers/brandMemberController.js`
- [ ] **T063** [P] Move `backend/controllers/brand/brandInviteController.js` to `backend/modules/brand/controllers/brandInviteController.js`
- [ ] **T064** [P] Move `backend/controllers/brand/brandStatsController.js` to `backend/modules/brand/controllers/brandStatsController.js`
- [ ] **T065** [P] Move `backend/services/brand/brandService.js` to `backend/modules/brand/services/brandService.js`
- [ ] **T066** [P] Move `backend/services/brand/brandMemberService.js` to `backend/modules/brand/services/brandMemberService.js`
- [ ] **T067** [P] Move `backend/services/brand/brandInviteService.js` to `backend/modules/brand/services/brandInviteService.js`
- [ ] **T068** [P] Move `backend/services/brand/brandStatsService.js` to `backend/modules/brand/services/brandStatsService.js`
- [ ] **T069** [P] Move `backend/routes/brandRoutes.js` to `backend/modules/brand/routes/brandRoutes.js`
- [ ] **T070** Create `backend/modules/brand/index.js` public interface and update imports to use database, user, file-storage, auth modules
- [ ] **T071** Update `backend/server.js`, create tests, README.md, commit: `feat(architecture): migrate Brand module (Phase 3a)`

**Dependencies**: T059 (Phase 2 complete) - Brand depends on Database, User, File Storage, Auth
**Validation**: Brand CRUD operations must work
**Deployment Gate**: T071

---

### T072-T080: Item Module Migration

- [ ] **T072** Create `backend/modules/item/` directory structure: `controllers/`, `services/`, `routes/`, `tests/`
- [ ] **T073** [P] Move `backend/controllers/itemController.js` to `backend/modules/item/controllers/itemController.js`
- [ ] **T074** [P] Create `backend/modules/item/services/itemService.js` extracting item management logic
- [ ] **T075** [P] Create `backend/modules/item/services/itemHistoryService.js` extracting history tracking
- [ ] **T076** [P] Move `backend/routes/gameRoutes.js` to `backend/modules/item/routes/gameRoutes.js`
- [ ] **T077** Create `backend/modules/item/index.js` public interface exporting: getItem, getUserItems, equipItem, unequipItem, routes
- [ ] **T078** Update imports to use database and file-storage modules (for 3D models and images)
- [ ] **T079** Update `backend/server.js` to load Item module
- [ ] **T080** Create tests, README.md, commit: `feat(architecture): migrate Item module (Phase 3b)`

**Dependencies**: T059 (Phase 2 complete) - Item depends on Database, File Storage
**Can run in parallel with**: T060-T071 (Brand) - different files
**Deployment Gate**: T080

---

### T081-T089: Shop Module Migration

- [ ] **T081** Create `backend/modules/shop/` directory structure: `controllers/`, `services/`, `routes/`, `tests/`
- [ ] **T082** [P] Move `backend/controllers/shopController.js` to `backend/modules/shop/controllers/shopController.js`
- [ ] **T083** [P] Create `backend/modules/shop/services/shopService.js` extracting purchase logic
- [ ] **T084** [P] Create `backend/modules/shop/services/transactionService.js` extracting transaction handling
- [ ] **T085** [P] Move `backend/routes/shopRoutes.js` to `backend/modules/shop/routes/shopRoutes.js`
- [ ] **T086** Create `backend/modules/shop/index.js` public interface exporting: purchaseItem, getShopListings, routes
- [ ] **T087** Update imports to use database, user, item, auth modules
- [ ] **T088** Update `backend/server.js` to load Shop module
- [ ] **T089** Create tests, README.md, commit: `feat(architecture): migrate Shop module (Phase 3c)`

**Dependencies**: T080 (Item complete) - Shop depends on Item for product catalog
**Can run in parallel with**: T060-T071 (Brand) - different files
**Deployment Gate**: T089

---

### T090-T098: News Module Migration

- [ ] **T090** Create `backend/modules/news/` directory structure: `controllers/`, `services/`, `routes/`, `tests/`
- [ ] **T091** [P] Move `backend/controllers/newsController.js` to `backend/modules/news/controllers/newsController.js`
- [ ] **T092** [P] Move `backend/controllers/commentController.js` to `backend/modules/news/controllers/commentController.js`
- [ ] **T093** [P] Create `backend/modules/news/services/newsService.js` extracting news CRUD and like/view logic
- [ ] **T094** [P] Create `backend/modules/news/services/commentService.js` extracting comment logic
- [ ] **T095** [P] Move `backend/routes/newsRoutes.js` to `backend/modules/news/routes/newsRoutes.js`
- [ ] **T096** Create `backend/modules/news/index.js` public interface exporting: getNews, createNews, likeNews, addComment, routes
- [ ] **T097** Update imports to use database, user, file-storage, auth modules
- [ ] **T098** Update `backend/server.js`, create tests, README.md, commit: `feat(architecture): migrate News module (Phase 3d)`

**Dependencies**: T059 (Phase 2 complete)
**Can run in parallel with**: T060-T089 (Brand, Item, Shop) - different files
**Deployment Gate**: T098

---

### T099-T107: Show Module Migration

- [ ] **T099** Create `backend/modules/show/` directory structure: `controllers/`, `services/`, `routes/`, `tests/`
- [ ] **T100** [P] Move `backend/controllers/showController.js` to `backend/modules/show/controllers/showController.js`
- [ ] **T101** [P] Create `backend/modules/show/services/showService.js` extracting show management and participation logic
- [ ] **T102** [P] Create `backend/modules/show/services/showStageService.js` extracting stage logic
- [ ] **T103** [P] Move `backend/routes/showRoutes.js` to `backend/modules/show/routes/showRoutes.js`
- [ ] **T104** Create `backend/modules/show/index.js` public interface exporting: getShow, participate, vote, getLeaderboard, routes
- [ ] **T105** Update imports to use database, user, brand, file-storage, auth modules
- [ ] **T106** Update `backend/server.js` to load Show module
- [ ] **T107** Create tests, README.md, commit: `feat(architecture): migrate Show module (Phase 3e)`

**Dependencies**: T071 (Brand complete) - Show depends on Brand
**Can run in parallel with**: T080-T098 (Item, Shop, News) - different files
**Deployment Gate**: T107

---

### T108-T117: Exchange Module Migration

- [ ] **T108** Create `backend/modules/exchange/` directory structure: `controllers/`, `services/`, `routes/`, `sockets/`, `tests/`
- [ ] **T109** [P] Move `backend/controllers/tradeController.js` to `backend/modules/exchange/controllers/tradeController.js`
- [ ] **T110** [P] Create `backend/modules/exchange/services/tradeService.js` extracting trade creation, acceptance, rejection logic
- [ ] **T111** [P] Move `backend/routes/tradeRoutes.js` to `backend/modules/exchange/routes/tradeRoutes.js`
- [ ] **T112** [P] Move `backend/sockets/tradeSocket.js` to `backend/modules/exchange/sockets/tradeSocket.js`
- [ ] **T113** Create `backend/modules/exchange/index.js` public interface exporting: createTrade, acceptTrade, rejectTrade, getTrades, routes, initializeSocket
- [ ] **T114** Update imports to use database, user, item, auth modules
- [ ] **T115** Update `backend/server.js` to load Exchange module and initialize WebSocket
- [ ] **T116** Create integration tests for trading and WebSocket functionality
- [ ] **T117** Create README.md, commit: `feat(architecture): migrate Exchange module (Phase 3f)`

**Dependencies**: T080 (Item complete) - Exchange depends on Item for trading items
**Can run in parallel with**: T060-T107 (Brand, Shop, News, Show) - different files
**Deployment Gate**: T117

---

### T118: Phase 3 Validation

- [ ] **T118** Run full integration test suite with all business modules migrated (`npm test`)

**Dependencies**: T071 (Brand), T080 (Item), T089 (Shop), T098 (News), T107 (Show), T117 (Exchange) complete
**Gate**: All tests must pass, verify hybrid state (11/12 modules modular, only Admin layered)

---

## Phase 4: Administrative Module

### T119-T127: Admin Module Migration

- [ ] **T119** Create `backend/modules/admin/` directory structure: `controllers/`, `services/`, `routes/`, `tests/`
- [ ] **T120** [P] Move `backend/controllers/adminUserController.js` to `backend/modules/admin/controllers/adminUserController.js`
- [ ] **T121** [P] Move `backend/controllers/adminShowController.js` to `backend/modules/admin/controllers/adminShowController.js`
- [ ] **T122** [P] Create `backend/modules/admin/services/adminUserService.js` extracting user management logic
- [ ] **T123** [P] Create `backend/modules/admin/services/adminShowService.js` extracting show management logic
- [ ] **T124** [P] Move `backend/routes/adminRoutes.js` to `backend/modules/admin/routes/adminRoutes.js`
- [ ] **T125** [P] Move `backend/routes/adminUserRoutes.js` to `backend/modules/admin/routes/adminUserRoutes.js`
- [ ] **T126** Create `backend/modules/admin/index.js` public interface exporting: manageUser, manageShow, getSystemStats, routes, userRoutes
- [ ] **T127** Update `backend/server.js`, create tests, README.md, commit: `feat(architecture): migrate Admin module (Phase 4)`

**Dependencies**: T118 (Phase 3 complete) - Admin depends on all business modules
**Deployment Gate**: T127

---

## Phase 5: Cleanup & Final Validation

### T128-T136: Directory Cleanup

- [ ] **T128** Verify `backend/controllers/` directory is empty (all controllers moved to modules)
- [ ] **T129** Verify `backend/services/` directory is empty (all services moved to modules)
- [ ] **T130** Verify `backend/routes/` directory is empty (all routes moved to modules)
- [ ] **T131** Verify `backend/models/` directory is empty (all models moved to database module)
- [ ] **T132** Remove empty directories: `backend/controllers/`, `backend/services/`, `backend/routes/`, `backend/models/`
- [ ] **T133** Remove empty directories: `backend/middlewares/`, `backend/utils/`, `backend/constants/` (moved to shared module)
- [ ] **T134** Remove empty directory: `backend/config/` (db.js moved to database module)
- [ ] **T135** Remove empty directory: `backend/sockets/` (tradeSocket.js moved to exchange module)
- [ ] **T136** Commit cleanup: `chore(architecture): remove empty layered directories - migration complete`

**Dependencies**: T127 (Admin complete) - all modules must be migrated before cleanup
**Validation**: Verify no code files remain in old directories

---

### T137-T145: Documentation & Validation

- [ ] **T137** [P] Update `backend/README.md` to document modular monolith structure with module dependency graph
- [ ] **T138** [P] Create `backend/docs/MODULE_DEPENDENCY_GRAPH.md` with visual dependency tree
- [ ] **T139** [P] Create `backend/docs/INTER_MODULE_COMMUNICATION.md` with examples of module interaction patterns
- [ ] **T140** [P] Update each module's README.md to include: purpose, dependencies, public API, usage examples
- [ ] **T141** Run full integration test suite (`npm test`) and verify 100% pass rate
- [ ] **T142** Run performance benchmarks and verify: response time degradation ≤10%, memory increase ≤25%
- [ ] **T143** Create migration completion report in `backend/docs/MODULAR_MONOLITH_MIGRATION_COMPLETE.md` documenting: migration duration, success metrics, lessons learned
- [ ] **T144** Update `.specify/memory/constitution.md` Principle II to document Module Pattern as evolution of Service Layer Pattern
- [ ] **T145** Final commit: `docs(architecture): complete modular monolith migration - 100% modular`

**Dependencies**: T136 (cleanup complete)
**Validation**: All tests pass, performance targets met

---

## Dependencies Graph

```
Phase 0 (Setup)
T001-T004
    ↓
Phase 1 (Foundation)
T005-T015 (Database) ← CRITICAL PATH
T016-T022 (Shared)
    ↓
T023 (Phase 1 Validation)
    ↓
Phase 2 (Core Modules)
T024-T034 (Auth)
    ↓
T035-T046 (User) ← depends on Auth
T047-T058 (File Storage)
    ↓
T059 (Phase 2 Validation)
    ↓
Phase 3 (Business Modules - can parallelize)
T060-T071 (Brand) ← depends on User, File Storage, Auth
T072-T080 (Item) [P] ← depends on File Storage
T081-T089 (Shop) ← depends on Item, User, Auth
T090-T098 (News) [P] ← depends on User, File Storage, Auth
T099-T107 (Show) ← depends on Brand, User, File Storage, Auth
T108-T117 (Exchange) [P] ← depends on Item, User, Auth
    ↓
T118 (Phase 3 Validation)
    ↓
Phase 4 (Admin)
T119-T127 (Admin) ← depends on all business modules
    ↓
Phase 5 (Cleanup)
T128-T136 (Directory Cleanup)
    ↓
T137-T145 (Documentation & Final Validation)
```

---

## Parallel Execution Examples

### Example 1: Database Module Files (T006-T008)

Can run in parallel - different file movements:

```bash
# Terminal 1
Task: "Move all files from backend/models/ to backend/modules/database/models/"

# Terminal 2
Task: "Move all files from backend/migrations/ to backend/modules/database/migrations/"

# Terminal 3
Task: "Move backend/config/db.js and backend/config/config.json to backend/modules/database/config/"
```

### Example 2: Phase 3 Business Modules (T072-T117)

Can run modules in parallel after dependencies met:

```bash
# Terminal 1: Item Module (T072-T080)
Task: "Migrate Item module - create structure, move files, create public interface, test"

# Terminal 2: News Module (T090-T098) - parallel with Item
Task: "Migrate News module - create structure, move files, create public interface, test"

# Terminal 3: Exchange Module (T108-T117) - depends on Item completing first
# Wait for T080 complete, then:
Task: "Migrate Exchange module - create structure, move files, WebSocket, test"
```

### Example 3: Documentation (T137-T140)

Can run in parallel - different files:

```bash
# Terminal 1
Task: "Update backend/README.md with modular structure documentation"

# Terminal 2
Task: "Create backend/docs/MODULE_DEPENDENCY_GRAPH.md"

# Terminal 3
Task: "Create backend/docs/INTER_MODULE_COMMUNICATION.md"
```

---

## Notes

- **[P] tasks** = Different files/modules, can run in parallel
- **Critical Path**: Database module (T005-T015) blocks everything
- **Hybrid State**: System functional at every step (layered + modular coexist)
- **Zero Downtime**: Each phase deployed incrementally
- **Rollback Strategy**: Per-module rollback (revert individual module migration commit)
- **Testing**: Integration tests run after each module migration
- **Total Tasks**: 145 tasks across 5 phases
- **Estimated Duration**: 4-6 weeks (depending on team size and parallel execution)

---

## Task Validation Checklist

- [x] All 12 modules have migration tasks (Database, Shared, Auth, User, File Storage, Brand, Item, Shop, News, Show, Exchange, Admin)
- [x] All tasks specify exact file paths
- [x] Tests run after each module migration
- [x] Deployment gates defined (commit points)
- [x] Cleanup tasks included
- [x] Documentation tasks included
- [x] Performance validation included
- [x] Constitution update included

---

**Ready for execution**: Start with T001 (backup) and proceed sequentially through phases.
**Next command**: Begin implementation with T001 or assign tasks to team members.

