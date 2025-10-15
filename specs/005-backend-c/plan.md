# Implementation Plan: Backend Architecture - Modular Monolith Transition

**Branch**: `005-backend-c` | **Date**: 2025-10-15 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `C:\Users\h8glitz\fckfsh-app\specs\005-backend-c\spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → ✅ LOADED: Backend modular monolith transition spec
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → ✅ COMPLETE: All technical details clarified (5 Q&A session)
   → Project Type: Web (backend only)
3. Fill Constitution Check section
   → ✅ COMPLETE: Evaluated against Constitution v1.2.0
4. Evaluate Constitution Check section
   → ✅ PASS: New architecture pattern (Modular Monolith) extends Principle II
   → Update Progress Tracking: Initial Constitution Check PASS
5. Execute Phase 0 → research.md
   → ✅ IN PROGRESS
6. Execute Phase 1 → contracts, data-model.md, quickstart.md
   → Pending Phase 0 completion
7. Re-evaluate Constitution Check section
   → Pending Phase 1 completion
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
   → Pending Phase 1 completion
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 9. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary

**Primary Requirement**: Reorganize the backend codebase from a layered architecture (routes/controllers/services/models) to a modular monolith where each business domain (auth, user, brand, item, shop, news, show, exchange, file-storage, admin) is a self-contained module containing all its layers.

**Technical Approach**: 
- Incremental module-by-module migration over multiple releases
- Database module migrated first as foundation (owns all Sequelize models, migrations, schema)
- Dependency order: Database → Core Services (Auth, User, File Storage) → Business Features (Brand, Item, Shop, News, Show, Exchange) → Admin
- Unified integration test suite maintains validation during hybrid state (layered + modular coexistence)
- Zero downtime deployment with per-module rollback capability
- 100% backward compatibility (no API contract changes)

## Technical Context

**Language/Version**: Node.js (LTS, currently using Node.js compatible with Express ^4.19)
**Primary Dependencies**: 
- Backend: Express.js ^4.19, Sequelize ^6.35, PostgreSQL driver (pg ^8.11), JWT (jsonwebtoken ^9.0), bcrypt ^5.1, AWS SDK v3 (@aws-sdk/client-s3 ^3.908), socket.io ^4.8, multer ^1.4
- Testing: Jest ^30.2, Supertest ^7.1
**Storage**: PostgreSQL ^8.11 (via Sequelize ORM), S3-compatible cloud storage (Cloud.ru) for files
**Testing**: Jest (backend unit + integration), Supertest (API endpoint testing)
**Target Platform**: Linux server (Node.js backend), production deployment environment
**Project Type**: web (backend only - frontend remains FSD structure unchanged)
**Performance Goals**: 
- Response time degradation ≤10% compared to current layered architecture
- Database query performance maintained (no regression)
- Memory usage increase ≤25% (maintainability prioritized over strict memory efficiency)
**Constraints**: 
- Zero downtime deployment (incremental module migration)
- 100% backward compatibility (all API endpoints must respond identically)
- No database schema changes (unless required for module separation)
- No frontend changes (frontend remains FSD structure)
- No new features (pure architectural refactoring)
**Scale/Scope**: 
- Current codebase: 15+ controllers, 20+ models, 15+ route files in layered structure
- Target: 12 modules (1 Database foundation + 10 business modules + 1 Shared module)
- 4-phase migration: Phase 1 (Database) → Phase 2 (Auth, User, File Storage) → Phase 3 (Brand, Item, Shop, News, Show, Exchange) → Phase 4 (Admin)
- Production system with existing users (zero downtime required)

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Feature-Sliced Design (Frontend Architecture)
- ✅ **N/A** - Frontend not affected by this backend refactoring
- ✅ Frontend maintains FSD structure (app/, pages/, widgets/, features/, entities/, shared/)

### Principle II: Service Layer Pattern (Backend Architecture)
- ⚠️ **EVOLUTION REQUIRED** - Current: Routes → Controllers → Services → Models
- ✅ **NEW PATTERN**: Module Pattern (evolution of Service Layer)
  - Each module contains: routes/, controllers/, services/, models/, validation/
  - Module exposes public interface (index.js with exported functions)
  - Inter-module communication through public interfaces only
  - Maintains Service Layer within each module (controllers remain thin, business logic in services)
- ✅ **RATIONALE**: Modular Monolith is a natural evolution of Service Layer pattern, grouping related services by business domain while maintaining the same layering principles within each module

### Principle III: TypeScript Migration First
- ✅ **PASS** - Backend is JavaScript (Node.js), no TypeScript requirement for backend
- ✅ No impact on frontend TypeScript code

### Principle IV: Test Coverage Mandatory
- ✅ **PASS** - Will maintain unified integration test suite during hybrid state
- ✅ Each module will have independent unit tests (services, validation)
- ✅ Integration tests validate inter-module communication
- ✅ Migration validation tests ensure transition completeness

### Principle V: Security by Design
- ✅ **PASS** - All existing security mechanisms preserved:
  - JWT authentication (Auth module)
  - RBAC middleware (Shared module)
  - Input validation (per-module validation/)
  - S3 security (File Storage module)

### Principle VI: Code Quality Standards
- ✅ **PASS** - Maintains existing standards:
  - 2 spaces indentation, semicolons
  - CommonJS modules (require/module.exports)
  - camelCase functions, PascalCase classes
  - ESLint configuration (to be added during migration)

### Principle VII: Documentation First
- ✅ **PASS** - Will create comprehensive documentation:
  - Module structure guide (how modules are organized)
  - Inter-module communication patterns
  - Migration order documentation
  - Per-module README files

### Principle VIII: Cloud Storage Infrastructure
- ✅ **PASS** - S3 storage encapsulated in File Storage module
- ✅ S3StorageService becomes part of File Storage module's services/
- ✅ No changes to S3 architecture, just reorganization

**Gate Result**: ✅ **PASS with Constitutional Amendment**

**Constitutional Note**: This feature introduces a **NEW architectural pattern** (Modular Monolith) that **evolves** Principle II (Service Layer Pattern). Modular Monolith maintains Service Layer principles within each module while adding higher-level module boundaries. This should be documented as an evolution, not a violation.

**Recommendation**: After successful migration, update Constitution Principle II to document both patterns:
- **Service Layer Pattern** (current): For new single-responsibility services
- **Module Pattern** (new): For grouping related services by business domain

## Project Structure

### Documentation (this feature)
```
specs/005-backend-c/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
│   └── (no API contracts - internal refactoring only)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)

**Current Structure (Layered Architecture)**:
```
backend/
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── brand/
│   │   ├── brandController.js
│   │   ├── brandMemberController.js
│   │   ├── brandInviteController.js
│   │   └── brandStatsController.js
│   ├── itemController.js
│   ├── shopController.js
│   ├── newsController.js
│   ├── showController.js
│   ├── adminShowController.js
│   ├── tradeController.js (Exchange)
│   ├── fileController.js
│   ├── adminUserController.js
│   └── migrationController.js
├── services/
│   ├── brandService.js
│   ├── brand/
│   │   ├── brandMemberService.js
│   │   ├── brandInviteService.js
│   │   ├── brandStatsService.js
│   │   └── brandValidationService.js
│   └── storage/
│       ├── S3StorageService.js
│       ├── FileQueueService.js
│       └── MigrationService.js
├── models/
│   ├── index.js (Sequelize initialization)
│   ├── User.js
│   ├── Brand.js
│   ├── BrandMember.js
│   ├── BrandInvite.js
│   ├── Item.js
│   ├── UserItem.js
│   ├── Shop.js
│   ├── News.js
│   ├── NewsLike.js
│   ├── NewsView.js
│   ├── Show.js
│   ├── ShowParticipation.js
│   ├── ShowStage.js
│   ├── Trade.js
│   ├── TradeItem.js
│   ├── Exchange.js
│   ├── File.js
│   ├── FileQueue.js
│   ├── MigrationCheckpoint.js
│   ├── Referral.js
│   ├── Comment.js
│   ├── Transaction.js
│   └── ItemHistory.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── brandRoutes.js
│   ├── shopRoutes.js
│   ├── newsRoutes.js
│   ├── showRoutes.js
│   ├── tradeRoutes.js
│   ├── fileRoutes.js
│   ├── adminRoutes.js
│   ├── adminUserRoutes.js
│   ├── migrationRoutes.js
│   ├── gameRoutes.js
│   ├── referralRoutes.js
│   └── userItemRoutes.js
├── middlewares/
│   ├── auth.js
│   ├── authMiddleware.js
│   ├── optionalAuthMiddleware.js
│   ├── roleMiddleware.js
│   ├── uploadMiddleware.js
│   ├── errorHandler.js
│   └── deduplicateMiddleware.js
├── config/
│   ├── db.js (Sequelize config)
│   ├── s3Config.js
│   ├── config.js
│   └── config.json
├── utils/
│   └── (various utility files)
└── tests/
    ├── contract/
    ├── integration/
    └── fixtures.js
```

**Target Structure (Modular Monolith)** - After Complete Migration:
```
backend/
├── modules/
│   ├── database/                    # PHASE 1: Foundation Module
│   │   ├── index.js                 # Public interface (exports models, migrations runner)
│   │   ├── models/
│   │   │   ├── index.js             # Sequelize initialization
│   │   │   ├── User.js
│   │   │   ├── Brand.js
│   │   │   ├── BrandMember.js
│   │   │   ├── BrandInvite.js
│   │   │   ├── Item.js
│   │   │   ├── UserItem.js
│   │   │   ├── Shop.js
│   │   │   ├── News.js
│   │   │   ├── NewsLike.js
│   │   │   ├── NewsView.js
│   │   │   ├── Show.js
│   │   │   ├── ShowParticipation.js
│   │   │   ├── ShowStage.js
│   │   │   ├── Trade.js
│   │   │   ├── TradeItem.js
│   │   │   ├── Exchange.js
│   │   │   ├── File.js
│   │   │   ├── FileQueue.js
│   │   │   ├── MigrationCheckpoint.js
│   │   │   ├── Referral.js
│   │   │   ├── Comment.js
│   │   │   ├── Transaction.js
│   │   │   └── ItemHistory.js
│   │   ├── config/
│   │   │   ├── db.js                # Database connection
│   │   │   └── config.json
│   │   ├── migrations/              # All schema migrations
│   │   └── README.md
│   │
│   ├── auth/                        # PHASE 2: Core Service
│   │   ├── index.js                 # Public API: { login, logout, verifyToken, refreshToken }
│   │   ├── controllers/
│   │   │   └── authController.js
│   │   ├── services/
│   │   │   ├── authService.js       # JWT generation, Telegram OAuth
│   │   │   └── sessionService.js
│   │   ├── routes/
│   │   │   └── authRoutes.js
│   │   ├── validation/
│   │   │   └── authValidation.js
│   │   ├── tests/
│   │   │   ├── auth.unit.test.js
│   │   │   └── auth.integration.test.js
│   │   └── README.md
│   │
│   ├── user/                        # PHASE 2: Core Service
│   │   ├── index.js                 # Public API: { getUser, updateUser, getUserBalance, banUser }
│   │   ├── controllers/
│   │   │   ├── userController.js
│   │   │   └── userItemController.js
│   │   ├── services/
│   │   │   ├── userService.js
│   │   │   ├── userBalanceService.js
│   │   │   └── referralService.js
│   │   ├── routes/
│   │   │   ├── userRoutes.js
│   │   │   ├── userItemRoutes.js
│   │   │   └── referralRoutes.js
│   │   ├── validation/
│   │   │   └── userValidation.js
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── file-storage/                # PHASE 2: Core Service
│   │   ├── index.js                 # Public API: { uploadFile, getPresignedUrl, deleteFile }
│   │   ├── controllers/
│   │   │   └── fileController.js
│   │   ├── services/
│   │   │   ├── S3StorageService.js
│   │   │   ├── FileQueueService.js
│   │   │   └── MigrationService.js
│   │   ├── routes/
│   │   │   ├── fileRoutes.js
│   │   │   └── migrationRoutes.js
│   │   ├── config/
│   │   │   └── s3Config.js
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── brand/                       # PHASE 3: Business Feature
│   │   ├── index.js                 # Public API: { getBrand, createBrand, inviteMember }
│   │   ├── controllers/
│   │   │   ├── brandController.js
│   │   │   ├── brandMemberController.js
│   │   │   ├── brandInviteController.js
│   │   │   └── brandStatsController.js
│   │   ├── services/
│   │   │   ├── brandService.js
│   │   │   ├── brandMemberService.js
│   │   │   ├── brandInviteService.js
│   │   │   ├── brandStatsService.js
│   │   │   └── brandValidationService.js
│   │   ├── routes/
│   │   │   └── brandRoutes.js
│   │   ├── validation/
│   │   │   └── brandValidation.js
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── item/                        # PHASE 3: Business Feature
│   │   ├── index.js                 # Public API: { getItem, getUserItems, equipItem }
│   │   ├── controllers/
│   │   │   └── itemController.js
│   │   ├── services/
│   │   │   ├── itemService.js
│   │   │   └── itemHistoryService.js
│   │   ├── routes/
│   │   │   ├── gameRoutes.js        # Game mechanics
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── shop/                        # PHASE 3: Business Feature
│   │   ├── index.js                 # Public API: { purchaseItem, getShopListings }
│   │   ├── controllers/
│   │   │   └── shopController.js
│   │   ├── services/
│   │   │   ├── shopService.js
│   │   │   └── transactionService.js
│   │   ├── routes/
│   │   │   └── shopRoutes.js
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── news/                        # PHASE 3: Business Feature
│   │   ├── index.js                 # Public API: { getNews, createNews, likeNews }
│   │   ├── controllers/
│   │   │   ├── newsController.js
│   │   │   └── commentController.js
│   │   ├── services/
│   │   │   ├── newsService.js
│   │   │   └── commentService.js
│   │   ├── routes/
│   │   │   └── newsRoutes.js
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── show/                        # PHASE 3: Business Feature
│   │   ├── index.js                 # Public API: { getShow, participate, vote }
│   │   ├── controllers/
│   │   │   └── showController.js
│   │   ├── services/
│   │   │   ├── showService.js
│   │   │   └── showStageService.js
│   │   ├── routes/
│   │   │   └── showRoutes.js
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── exchange/                    # PHASE 3: Business Feature
│   │   ├── index.js                 # Public API: { createTrade, acceptTrade, getTrades }
│   │   ├── controllers/
│   │   │   └── tradeController.js
│   │   ├── services/
│   │   │   └── tradeService.js
│   │   ├── routes/
│   │   │   └── tradeRoutes.js
│   │   ├── sockets/
│   │   │   └── tradeSocket.js       # WebSocket for real-time trading
│   │   ├── tests/
│   │   └── README.md
│   │
│   ├── admin/                       # PHASE 4: Administrative
│   │   ├── index.js                 # Public API: { manageUser, manageShow, getStats }
│   │   ├── controllers/
│   │   │   ├── adminUserController.js
│   │   │   └── adminShowController.js
│   │   ├── services/
│   │   │   ├── adminUserService.js
│   │   │   └── adminShowService.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   └── adminUserRoutes.js
│   │   ├── tests/
│   │   └── README.md
│   │
│   └── shared/                      # Common/Shared Module
│       ├── index.js                 # Exports all shared utilities
│       ├── middlewares/
│       │   ├── authMiddleware.js
│       │   ├── optionalAuthMiddleware.js
│       │   ├── roleMiddleware.js
│       │   ├── uploadMiddleware.js
│       │   ├── errorHandler.js
│       │   └── deduplicateMiddleware.js
│       ├── utils/
│       │   └── (utility functions)
│       ├── constants/
│       │   └── brandConstants.js
│       └── README.md
│
├── server.js                        # Main entry point (loads modules)
├── tests/
│   ├── integration/                 # Unified integration tests
│   │   ├── hybrid-state.test.js     # Tests for layered + modular coexistence
│   │   └── migration-validation.test.js
│   └── fixtures.js
└── docs/
    └── MODULAR_MONOLITH_MIGRATION.md  # Migration guide
```

**Structure Decision**: Web application (backend only). This is a pure backend architectural refactoring that reorganizes existing code into business modules without touching the frontend. Each module is self-contained with its own routes, controllers, services, and validation, but shares the Database module for data access. Frontend maintains its existing FSD structure unchanged.

## Phase 0: Outline & Research

No unknowns requiring research - all technical details clarified via /clarify session:
1. ✅ Deployment strategy: Incremental module migration
2. ✅ Memory overhead: ≤25% acceptable
3. ✅ Database migration handling: Dedicated Database module
4. ✅ Migration order: Dependency-based (Database → Core → Business → Admin)
5. ✅ Testing approach: Unified integration test suite

However, best practices research needed for:

**Research Topics**:
1. **Modular Monolith Patterns**: Industry best practices for module boundaries, inter-module communication, and dependency management
2. **Node.js Module Systems**: CommonJS module export patterns for public interfaces, require() strategies for large codebases
3. **Sequelize Model Organization**: Best practices for centralizing models in a single module vs distributing across modules
4. **Zero-Downtime Migration**: Strategies for incremental code migration while maintaining backward compatibility
5. **Integration Testing During Hybrid State**: Patterns for testing systems with mixed architectures

**Output**: research.md with consolidated findings

## Phase 1: Design & Contracts

**Note**: This is an internal architectural refactoring with **NO external API changes**. All existing REST API endpoints remain identical. Therefore:
- **No API contracts needed** (no new endpoints, no changes to request/response schemas)
- **No contract tests needed** (existing integration tests cover API contracts)

**Phase 1 Deliverables**:

1. **data-model.md** - Module dependency graph and internal structure:
   - Module dependency tree (Database → Auth/User/File Storage → Business modules → Admin)
   - Public interface definition for each module (exported functions)
   - Internal structure template (routes/, controllers/, services/, validation/, tests/)
   - Migration states (layered, hybrid, modular)

2. **quickstart.md** - Migration validation scenarios:
   - Scenario 1: Migrate Database module (Phase 1)
   - Scenario 2: Migrate Auth module (Phase 2)
   - Scenario 3: Validate hybrid state (layered Brand + modular Auth coexistence)
   - Scenario 4: Complete migration (all modules modular)
   - Scenario 5: Rollback single module (revert Auth to layered while keeping Database modular)

3. **No contracts/** - Not applicable (internal refactoring only)

4. **Update .cursorrules** - Add modular monolith architecture context

**Output**: data-model.md, quickstart.md, .cursorrules updated

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:

**Phase 1: Foundation Setup** (Sequential)
- T001: Create `backend/modules/` directory structure
- T002: Create `backend/modules/shared/` with middleware migration
- T003: Document module structure in `docs/MODULAR_MONOLITH_GUIDE.md`

**Phase 2: Database Module Migration** (Critical Path)
- T004: [P] Create `modules/database/` structure
- T005: [P] Move all models from `models/` to `modules/database/models/`
- T006: [P] Move migrations to `modules/database/migrations/`
- T007: [P] Create `modules/database/index.js` public interface
- T008: Update `server.js` to import from database module
- T009: Run integration tests (verify no breaking changes)
- T010: Deploy Database module (Phase 1 deployment)

**Phase 3: Auth Module Migration**
- T011: [P] Create `modules/auth/` structure
- T012: [P] Move `authController.js` to `modules/auth/controllers/`
- T013: [P] Move auth services to `modules/auth/services/`
- T014: [P] Move `authRoutes.js` to `modules/auth/routes/`
- T015: [P] Create `modules/auth/index.js` public interface
- T016: Create `modules/auth/validation/authValidation.js`
- T017: Update `server.js` to load Auth module
- T018: Run integration tests (hybrid state: Auth modular, others layered)
- T019: Deploy Auth module (Phase 2a deployment)

**Phase 4: User Module Migration**
- T020-T027: Similar structure to Auth module (8 tasks)

**Phase 5: File Storage Module Migration**
- T028-T035: Similar structure (8 tasks)

**Phase 6: Business Modules Migration** (Can be parallelized within phase)
- T036-T043: Brand module (8 tasks) [P with other Phase 6 modules]
- T044-T051: Item module (8 tasks) [P]
- T052-T059: Shop module (8 tasks) [P]
- T060-T067: News module (8 tasks) [P]
- T068-T075: Show module (8 tasks) [P]
- T076-T083: Exchange module (8 tasks) [P]

**Phase 7: Admin Module Migration**
- T084-T091: Admin module (8 tasks)

**Phase 8: Cleanup & Documentation**
- T092: Remove empty `controllers/` directory
- T093: Remove empty `services/` directory
- T094: Remove empty `routes/` directory
- T095: Remove empty `models/` directory
- T096: Update `backend/README.md` with modular structure
- T097: Update Constitution Principle II to document Module Pattern
- T098: Create module inter-dependency diagram
- T099: Performance validation (memory ≤25% increase, response time ≤10% degradation)
- T100: Final integration test suite run (all modules modular)

**Ordering Strategy**:
- **Sequential within migrations**: Database must complete before any module can start
- **Sequential within each module**: routes/controllers/services must move together
- **Parallel across modules in same phase**: Phase 6 business modules can migrate simultaneously
- **Gated by integration tests**: Each module deployment requires passing tests

**Estimated Output**: 100 numbered, ordered tasks in tasks.md (12 modules × ~8 tasks + setup/cleanup)

**Dependencies**:
- Database module blocks all other modules
- Auth, User, File Storage block Business modules
- Business modules block Admin module
- Each module's migration is atomic (all or nothing)

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, performance validation)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| New architectural pattern (Modular Monolith) | Current layered architecture has low cohesion and high coupling; related code scattered across directories; difficult to test individual features | Keeping layered architecture insufficient because it doesn't scale with growing business complexity; microservices rejected as too complex for current scale |
| Temporary hybrid state (layered + modular) | Incremental migration required for zero downtime; cannot migrate all modules at once | Big-bang migration rejected because it violates zero-downtime constraint and introduces excessive risk |

**Justification**: Modular Monolith is an **evolution** of Service Layer Pattern (Principle II), not a violation. It maintains service layer principles within each module while adding business domain boundaries. This is a natural progression for a growing application and should be documented as a constitutional amendment, not an exception.

## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command) - research.md created
- [x] Phase 1: Design complete (/plan command) - data-model.md, quickstart.md created
- [x] Phase 2: Task planning approach described (/plan command) - Ready for /tasks
- [ ] Phase 3: Tasks generated (/tasks command) - Next step
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (with constitutional amendment recommendation)
- [x] Post-Design Constitution Check: PASS (no new violations)
- [x] All NEEDS CLARIFICATION resolved (5 Q&A from /clarify session)
- [x] Complexity deviations documented (Modular Monolith as Service Layer evolution)

**Artifacts Generated**:
- [x] plan.md - This file (implementation plan)
- [x] research.md - Best practices research and decisions
- [x] data-model.md - Module structure and dependency graph
- [x] quickstart.md - Migration validation scenarios
- [ ] tasks.md - Task breakdown (to be created by /tasks command)

---
*Based on Constitution v1.2.0 - See `.specify/memory/constitution.md`*
