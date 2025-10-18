# Implementation Plan: Operational Excellence - P0 Critical & P1 High Priority

**Branch**: `006-operational-excellence-p0-p1` | **Date**: 2025-10-16 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/006-operational-excellence-p0-p1/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → ✅ LOADED: Operational excellence P0+P1 requirements from Constitution v1.3.0
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → ✅ COMPLETE: All technologies specified in Constitution v1.3.0
   → Project Type: Web (backend + frontend infrastructure)
3. Fill Constitution Check section
   → ✅ COMPLETE: Evaluated against Constitution v1.3.0
4. Evaluate Constitution Check section
   → ✅ PASS: Implementing constitutional requirements (Principles IV, V, IX)
   → Update Progress Tracking: Initial Constitution Check PASS
5. Execute Phase 0 → research.md
   → ✅ COMPLETE: Research on 8 technologies
6. Execute Phase 1 → data-model.md, quickstart.md
   → ✅ COMPLETE: Infrastructure model and validation scenarios
7. Re-evaluate Constitution Check section
   → ✅ PASS: No violations introduced
   → Update Progress Tracking: Post-Design Constitution Check PASS
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
   → ✅ COMPLETE: Task strategy defined
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 9. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary

**Primary Requirement**: Implement all P0 critical security/testing requirements and P1 high priority operational requirements from Constitution v1.3.0 Principle IX (Operational Excellence).

**Technical Approach**:
- **P0 Security** (Week 1): Add rate limiting (express-rate-limit), security headers (Helmet.js), input validation (express-validator), rotate all credentials, write integration tests for 5 critical paths (auth, brand, shop, show, files)
- **P1 Operations** (Weeks 2-3): Structured logging (Winston), error tracking (Sentry), CI/CD pipeline (GitHub Actions), API documentation (Swagger/OpenAPI), code formatting (Prettier)
- **Phased deployment**: P0 first (security critical), then P1 (operational improvements)
- **Zero downtime**: All changes backward compatible, no API changes
- **Target outcomes**: 70% backend test coverage, 0 credentials in Git, complete observability

## Technical Context

**Language/Version**: Node.js 20.x LTS (backend), TypeScript 5.x (frontend)
**Primary Dependencies**: 
- **P0 Security**: express-rate-limit ^7.4, helmet ^8.0, express-validator ^7.2
- **P1 Logging**: winston ^3.17
- **P1 Monitoring**: @sentry/node ^8.46, @sentry/react ^8.46
- **P1 Documentation**: swagger-ui-express ^5.0, swagger-jsdoc ^6.2
- **P1 Formatting**: prettier ^3.4
- **P1 CI/CD**: GitHub Actions (integrated with GitHub)

**Storage**: PostgreSQL (existing), logs to file + console, errors to Sentry cloud
**Testing**: Jest ^30.2, Supertest ^7.1 (existing), expand integration test coverage from <20% to 70%
**Target Platform**: Linux server (backend), modern browsers (frontend)
**Project Type**: web (backend + frontend, infrastructure changes across both)

**Performance Goals**: 
- Response time degradation ≤10% after rate limiting and logging overhead
- CI/CD pipeline completes <5 minutes for full test suite
- Log write performance <1ms p95
- Sentry error capture <10ms overhead

**Constraints**: 
- Zero downtime deployment (all changes must be backward compatible)
- No API contract changes (internal infrastructure only)
- Existing codebase (modular monolith with 12 modules)
- Production system with active users
- Security credentials must be rotated without service interruption

**Scale/Scope**: 
- 12 backend modules to update (rate limiting, validation, logging in each)
- ~200 API endpoints to document (Swagger)
- ~500 console.log calls to replace with Winston
- 5 critical integration test suites to write (auth, brand, shop, show, files)
- Full backend + frontend codebase to format with Prettier
- 1 CI/CD pipeline to create (GitHub Actions)

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Feature-Sliced Design (Frontend Architecture)
- ✅ **COMPLIANT** - Frontend changes minimal (Sentry integration in `shared/`, Prettier formatting)
- ✅ FSD structure maintained, no architectural changes

### Principle II: Modular Monolith Architecture (Backend Architecture)
- ✅ **COMPLIANT** - Security and logging applied to existing 12 modules
- ✅ No new modules created, enhancements to existing modules
- ✅ Rate limiting at server level (applies to all modules)
- ✅ Validation added to each module's validation/ directory
- ✅ Winston logging replaces console.log across all modules

### Principle III: TypeScript Migration First
- ✅ **COMPLIANT** - No new code, only infrastructure additions
- ✅ Sentry integration uses TypeScript types

### Principle IV: Test Coverage Mandatory
- ✅ **PRIMARY OBJECTIVE** - Directly implements this principle
- ✅ Target: 70% backend coverage (from <20%)
- ✅ Integration tests for 5 critical paths (auth, brand, shop, show, files)
- ✅ TDD workflow enforced by CI/CD pipeline

### Principle V: Security by Design
- ✅ **PRIMARY OBJECTIVE** - Directly implements this principle
- ✅ Rate limiting: DDoS protection (100 req/15min per IP)
- ✅ Security headers: XSS, clickjacking prevention (Helmet.js)
- ✅ Input validation: SQL injection, XSS prevention (express-validator)
- ✅ Credential rotation: Remove all secrets from Git history

### Principle VI: Code Quality Standards
- ✅ **ENHANCED** - Prettier enforces consistent formatting
- ✅ ESLint remains active
- ✅ CI/CD enforces quality gates before merge

### Principle VII: Documentation First
- ✅ **PRIMARY OBJECTIVE** - Swagger/OpenAPI documents all 200 API endpoints
- ✅ Replaces TODO for API documentation (P1 priority)

### Principle VIII: Cloud Storage Infrastructure
- ✅ **COMPLIANT** - No changes to S3 architecture
- ✅ S3 credentials rotated as part of P0

### Principle IX: Operational Excellence
- ✅ **PRIMARY OBJECTIVE** - Directly implements this NEW principle
- ✅ Structured logging (Winston)
- ✅ Error tracking (Sentry)
- ✅ CI/CD pipeline (GitHub Actions)
- ✅ Security operations (credential rotation, scanning)
- ✅ Performance monitoring (health check endpoint)

**Gate Result**: ✅ **PASS** - This feature IMPLEMENTS constitutional requirements, no violations

**Constitutional Note**: This feature fulfills P0 and P1 requirements from Constitution v1.3.0, making the system production-ready per constitutional standards.

## Project Structure

### Documentation (this feature)
```
specs/006-operational-excellence-p0-p1/
├── spec.md              # Feature specification
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command) - ✅ COMPLETE
├── data-model.md        # Phase 1 output (/plan command) - ✅ COMPLETE
├── quickstart.md        # Phase 1 output (/plan command) - ✅ COMPLETE
├── contracts/           # Phase 1 output - NOT APPLICABLE (infrastructure feature)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)

```
backend/
├── modules/             # 12 modules (all receive updates)
│   ├── auth/
│   │   ├── controllers/ # Add input validation
│   │   ├── services/    # Add Winston logging
│   │   ├── validation/  # NEW: express-validator schemas
│   │   └── tests/       # NEW: integration tests
│   ├── brand/
│   │   ├── validation/  # NEW: express-validator schemas
│   │   └── tests/       # NEW: integration tests
│   ├── shop/
│   │   ├── validation/  # NEW: express-validator schemas
│   │   └── tests/       # NEW: integration tests
│   ├── show/
│   │   ├── validation/  # NEW: express-validator schemas
│   │   └── tests/       # NEW: integration tests
│   ├── file-storage/
│   │   ├── validation/  # NEW: express-validator schemas
│   │   └── tests/       # NEW: integration tests
│   └── ... (other modules receive similar updates)
├── server.js            # Add rate limiting, Helmet.js, health check endpoint
├── config/
│   ├── winston.js       # NEW: Winston logger configuration
│   ├── sentry.js        # NEW: Sentry configuration
│   └── swagger.js       # NEW: Swagger/OpenAPI configuration
├── docs/
│   └── api/
│       └── swagger.json # NEW: Generated OpenAPI spec
├── tests/
│   └── integration/     # NEW: 5 critical path test suites
│       ├── auth.integration.test.js
│       ├── brand.integration.test.js
│       ├── shop.integration.test.js
│       ├── show.integration.test.js
│       └── file-storage.integration.test.js
└── .env.example         # Updated with new structure

frontend/
├── src/
│   └── shared/
│       └── lib/
│           └── sentry.ts # NEW: Sentry frontend integration
├── .prettierrc          # NEW: Prettier configuration
└── .prettierignore      # NEW: Prettier ignore patterns

.github/
└── workflows/
    └── ci.yml           # NEW: CI/CD pipeline

.prettierrc              # NEW: Root Prettier config (both backend + frontend)
.prettierignore          # NEW: Root Prettier ignore patterns
```

**Structure Decision**: Web application (backend + frontend). This is an infrastructure feature that adds security, testing, logging, and documentation capabilities across the existing modular monolith architecture. Backend receives most updates (12 modules), frontend receives Sentry integration and Prettier formatting. No architectural changes, only operational enhancements.

## Phase 0: Outline & Research

No unknowns requiring clarification - all technologies specified in Constitution v1.3.0. However, best practices research needed for implementation details:

**Research Topics**:
1. **express-rate-limit**: Configuration strategies, Redis vs in-memory store, bypass strategies for health checks
2. **Helmet.js**: Security headers configuration, CSP policies, compatibility with existing CORS
3. **express-validator**: Schema definition patterns, error handling, custom validators
4. **Winston**: Log levels, transports (file + console), log rotation, structured logging format
5. **Sentry**: SDK setup, error boundaries (React), breadcrumbs, sampling strategies
6. **Swagger/OpenAPI**: JSDoc patterns, schema generation, UI hosting, authentication documentation
7. **Prettier**: Configuration for multi-language project (JS + TS), integration with ESLint
8. **GitHub Actions**: Workflow structure, caching strategies, PostgreSQL service setup, secrets management

**Output**: research.md with consolidated findings (✅ COMPLETE - see research.md)

## Phase 1: Design & Contracts

**Note**: This is an infrastructure feature with **NO new API endpoints**. Existing endpoints receive security hardening, validation, and documentation.

**Phase 1 Deliverables**:

1. **data-model.md** - Infrastructure components model (✅ COMPLETE):
   - Rate limiter configuration (store, window, max requests)
   - Validation schemas structure (per-module organization)
   - Logger configuration (transports, levels, format)
   - Error tracker configuration (DSN, sampling, breadcrumbs)
   - CI/CD pipeline structure (jobs, steps, caching)
   - API documentation structure (tags, security schemes)

2. **quickstart.md** - Validation scenarios (✅ COMPLETE):
   - Scenario 1: P0 Security - Rate limiting blocks excessive requests
   - Scenario 2: P0 Security - Security headers prevent XSS
   - Scenario 3: P0 Security - Input validation rejects malicious data
   - Scenario 4: P0 Testing - Integration tests pass for critical paths
   - Scenario 5: P1 Operations - CI/CD pipeline runs on PR
   - Scenario 6: P1 Operations - Errors captured in Sentry
   - Scenario 7: P1 Operations - API docs accessible at /api-docs

3. **No contracts/** - Not applicable (no new API endpoints, infrastructure only)

**Output**: data-model.md, quickstart.md (✅ COMPLETE)

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:

**Phase 1: P0 Security Hardening** (Sequential - Week 1)
- T001: Install P0 dependencies (express-rate-limit, helmet, express-validator)
- T002: Configure rate limiting in server.js (100 req/15min per IP)
- T003: Configure Helmet.js in server.js (security headers)
- T004: [P] Create validation schemas for auth module
- T005: [P] Create validation schemas for brand module
- T006: [P] Create validation schemas for shop module
- T007: [P] Create validation schemas for show module
- T008: [P] Create validation schemas for file-storage module
- T009: Apply validation middleware to all endpoints
- T010: Test validation with malicious inputs
- T011: Document credential rotation procedure
- T012: Rotate database password
- T013: Rotate S3 access keys
- T014: Rotate Telegram bot token
- T015: Rotate JWT secret
- T016: Remove old credentials from Git history

**Phase 2: P0 Integration Tests** (Can parallelize test writing - Days 3-5)
- T017: [P] Write auth integration tests (login, token refresh, logout)
- T018: [P] Write brand integration tests (create, invite, membership)
- T019: [P] Write shop integration tests (purchase, transactions)
- T020: [P] Write show integration tests (participate, voting)
- T021: [P] Write file-storage integration tests (S3 upload, pre-signed URLs)
- T022: Run all tests and verify 70% coverage target
- T023: Fix any failing tests
- T024: Deploy P0 changes to staging
- T025: Verify P0 changes in staging
- T026: Deploy P0 to production

**Phase 3: P1 Structured Logging** (Sequential - Week 2, Days 1-2)
- T027: Install winston dependencies
- T028: Create winston configuration (config/winston.js)
- T029: [P] Replace console.log in auth module
- T030: [P] Replace console.log in user module
- T031: [P] Replace console.log in brand module
- T032: [P] Replace console.log in shop module
- T033: [P] Replace console.log in other modules
- T034: Configure log rotation
- T035: Test structured logging

**Phase 4: P1 Error Tracking** (Sequential - Week 2, Days 3-4)
- T036: Create Sentry account/project
- T037: Install @sentry/node and @sentry/react
- T038: Configure Sentry backend (config/sentry.js)
- T039: Configure Sentry frontend (src/shared/lib/sentry.ts)
- T040: Add error boundaries to React app
- T041: Test error capture
- T042: Configure alerting rules

**Phase 5: P1 CI/CD Pipeline** (Sequential - Week 2, Day 5)
- T043: Create .github/workflows/ci.yml
- T044: Configure PostgreSQL service
- T045: Add lint job (backend + frontend)
- T046: Add test job (backend + frontend)
- T047: Add build job (frontend)
- T048: Setup caching for node_modules
- T049: Configure branch protection rules
- T050: Test pipeline with sample PR

**Phase 6: P1 API Documentation** (Sequential - Week 3, Days 1-2)
- T051: Install swagger-ui-express and swagger-jsdoc
- T052: Create swagger configuration (config/swagger.js)
- T053: [P] Add JSDoc to auth endpoints
- T054: [P] Add JSDoc to brand endpoints
- T055: [P] Add JSDoc to shop endpoints
- T056: [P] Add JSDoc to show endpoints
- T057: [P] Add JSDoc to file-storage endpoints
- T058: [P] Add JSDoc to other module endpoints
- T059: Generate OpenAPI spec
- T060: Serve Swagger UI at /api-docs
- T061: Test API documentation

**Phase 7: P1 Code Formatting** (Sequential - Week 3, Day 3)
- T062: Install prettier
- T063: Create .prettierrc configuration
- T064: Create .prettierignore
- T065: Format entire backend codebase
- T066: Format entire frontend codebase
- T067: Add prettier check to CI/CD
- T068: Document formatting standards

**Phase 8: Final Validation & Deployment** (Sequential - Week 3, Days 4-5)
- T069: Run full test suite (backend + frontend)
- T070: Verify 70% backend coverage achieved
- T071: Verify 0 credentials in Git history
- T072: Verify all Swagger docs render correctly
- T073: Verify CI/CD pipeline passes
- T074: Execute quickstart.md validation scenarios
- T075: Deploy P1 changes to staging
- T076: Verify P1 changes in staging
- T077: Deploy P1 to production
- T078: Monitor Sentry for first 24 hours
- T079: Update Constitution TODO checkboxes
- T080: Document operational procedures

**Ordering Strategy**:
- **P0 before P1**: Security is critical, operations improve efficiency
- **Sequential within P0**: Credentials rotation requires careful coordination
- **Parallel test writing**: Each integration test suite is independent
- **Parallel validation schemas**: Each module's validation is independent
- **Sequential logging migration**: Avoid merge conflicts in same files
- **Sequential CI/CD**: Pipeline must work before relying on it

**Estimated Output**: 80 numbered, ordered tasks in tasks.md

**Dependencies**:
- P0 security must complete before P1 operations
- Credential rotation before production deployment
- Integration tests before coverage validation
- CI/CD pipeline before branch protection
- Winston logging before Sentry (better error context)
- Prettier last (avoid reformatting conflicts)

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, verify coverage targets)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

**NO VIOLATIONS** - This feature implements constitutional requirements, no exceptions needed.

## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command) - ✅ research.md created
- [x] Phase 1: Design complete (/plan command) - ✅ data-model.md, quickstart.md created
- [x] Phase 2: Task planning approach described (/plan command) - ✅ Ready for /tasks
- [ ] Phase 3: Tasks generated (/tasks command) - Next step
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (implements Principles IV, V, IX)
- [x] Post-Design Constitution Check: PASS (no violations introduced)
- [x] All NEEDS CLARIFICATION resolved (all technologies specified in Constitution)
- [x] Complexity deviations documented (N/A - no violations)

**Artifacts Generated**:
- [x] plan.md - This file (implementation plan)
- [x] research.md - Technology research and best practices
- [x] data-model.md - Infrastructure components model
- [x] quickstart.md - Validation scenarios
- [ ] tasks.md - Task breakdown (to be created by /tasks command)

---
*Based on Constitution v1.3.0 - See `.specify/memory/constitution.md`*

