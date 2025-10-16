
# Implementation Plan: S3 Object Storage Migration

**Branch**: `002-s3-storage-migration` | **Date**: 2025-10-13 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `C:\Users\h8glitz\fckfsh-app\specs\002-s3-storage-migration\spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → If not found: ERROR "No feature spec at {path}"
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → Detect Project Type from file system structure or context (web=frontend+backend, mobile=app+api)
   → Set Structure Decision based on project type
3. Fill the Constitution Check section based on the content of the constitution document.
4. Evaluate Constitution Check section below
   → If violations exist: Document in Complexity Tracking
   → If no justification possible: ERROR "Simplify approach first"
   → Update Progress Tracking: Initial Constitution Check
5. Execute Phase 0 → research.md
   → If NEEDS CLARIFICATION remain: ERROR "Resolve unknowns"
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent-specific template file (e.g., `CLAUDE.md` for Claude Code, `.github/copilot-instructions.md` for GitHub Copilot, `GEMINI.md` for Gemini CLI, `QWEN.md` for Qwen Code or `AGENTS.md` for opencode).
7. Re-evaluate Constitution Check section
   → If new violations: Refactor design, return to Phase 1
   → Update Progress Tracking: Post-Design Constitution Check
8. Plan Phase 2 → Describe task generation approach (DO NOT create tasks.md)
9. STOP - Ready for /tasks command
```

**IMPORTANT**: The /plan command STOPS at step 7. Phases 2-4 are executed by other commands:
- Phase 2: /tasks command creates tasks.md
- Phase 3-4: Implementation execution (manual or via tools)

## Summary
**Primary Requirement**: Migrate all file storage from local filesystem to Cloud.ru S3-compatible object storage, ensuring zero downtime, data integrity, and scalable cloud-based file management for avatars, brand logos, news images, and 3D item models.

**Technical Approach**: 
- Integrate AWS S3 SDK with Cloud.ru S3-compatible endpoint
- Implement checkpointed migration strategy for existing 70 files (44.5 MB)
- Add file operation queue for offline resilience
- Deprecate local storage with 7-day retention period
- Track metrics and logs for observability

## Technical Context
**Language/Version**: Node.js (backend), React + TypeScript (frontend)
**Primary Dependencies**: 
- Backend: Express.js, Sequelize, Multer (current upload), **AWS SDK v3** (new for S3)
- Frontend: React, Vite, Zustand (state management)
**Storage**: 
- Database: MySQL (via Sequelize ORM)
- Files (current): Local filesystem (`backend/uploads/`)
- Files (target): Cloud.ru S3-compatible object storage
**Testing**: Jest (backend), Vitest (frontend contract tests)
**Target Platform**: Linux server (backend), Web browser (frontend)
**Project Type**: web (frontend + backend)
**Performance Goals**: 
- File upload: <30s for 50MB files
- File download: <2s initial load
- Concurrent uploads: 10+ simultaneous
**Constraints**: 
- Zero downtime during migration
- 99.9% uptime requirement for object storage
- 7-day retention for local files post-migration
- Max 50MB per file upload
**Scale/Scope**: 
- Current: 70 files, 44.5 MB total
- Target: 100k+ files, 100GB+ capacity
- File categories: 5 (avatars, logos, news, item models, item images)

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Feature-Sliced Design (Frontend)
- ✅ **PASS** - No frontend UI components needed for S3 migration
- ✅ Frontend only needs updated API client imports (existing FSD structure preserved)

### Principle II: Service Layer Pattern (Backend)
- ✅ **PASS** - Migration will use Service Layer pattern:
  - New `S3StorageService` for S3 operations
  - New `MigrationService` for checkpoint-based migration
  - Controllers remain thin (orchestration only)
  - All business logic in services

### Principle III: TypeScript Migration First
- ✅ **PASS** - Backend is JavaScript (Node.js), no TypeScript requirement for backend
- ✅ Frontend API client updates will maintain TypeScript

### Principle IV: Simplicity First
- ✅ **PASS** - No new architectural layers added
- ✅ S3 integration uses standard AWS SDK patterns
- ✅ Migration is one-time operation with simple checkpoint resume

### Principle V: Test-Driven Development
- ✅ **PASS** - Will create contract tests before implementation
- ✅ Integration tests for migration scenarios
- ✅ Unit tests for S3StorageService

### Principle VI: Contract-First APIs
- ✅ **PASS** - Will define OpenAPI schemas for new endpoints:
  - POST /api/files/upload (S3-backed)
  - GET /api/files/:id (S3-backed)
  - GET /api/admin/migration/status
  - POST /api/admin/migration/start

### Principle VII: Security & Auth
- ✅ **PASS** - S3 credentials stored in environment variables
- ✅ File upload restricted to authenticated users (existing auth middleware)
- ✅ Admin-only access to migration endpoints

### Principle VIII: Error Handling
- ✅ **PASS** - Graceful S3 outage handling via queue
- ✅ Retry mechanism for failed uploads (max 3 attempts)
- ✅ Structured error logging (JSON format)

**Gate Result**: ✅ **PASS** - All constitutional principles satisfied

## Project Structure

### Documentation (this feature)
```
specs/002-s3-storage-migration/
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
│   ├── upload-file.yaml
│   ├── get-file.yaml
│   ├── migration-status.yaml
│   └── start-migration.yaml
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
backend/
├── services/
│   └── storage/
│       ├── S3StorageService.js        # NEW: S3 operations (upload, download, delete)
│       ├── MigrationService.js        # NEW: Checkpointed migration logic
│       └── FileQueueService.js        # NEW: Offline queue for S3 outages
├── controllers/
│   ├── fileController.js              # NEW: File upload/download endpoints
│   └── migrationController.js         # NEW: Admin migration endpoints
├── routes/
│   ├── fileRoutes.js                  # NEW: /api/files routes
│   └── migrationRoutes.js             # NEW: /api/admin/migration routes
├── middlewares/
│   └── uploadMiddleware.js            # UPDATED: Switch from local to S3
├── models/
│   ├── File.js                        # NEW: File metadata model
│   └── MigrationCheckpoint.js         # NEW: Migration progress tracking
├── config/
│   └── s3Config.js                    # NEW: S3 client configuration
└── tests/
    ├── contract/
    │   ├── upload-file.test.js        # NEW: Contract test for file upload
    │   ├── get-file.test.js           # NEW: Contract test for file retrieval
    │   └── migration.test.js          # NEW: Contract test for migration API
    └── integration/
        ├── s3-storage.test.js         # NEW: S3 operations integration test
        └── migration.test.js          # NEW: Migration scenarios test

frontend/
├── src/
│   └── shared/
│       └── api/
│           └── fileApi.ts             # UPDATED: Use new S3-backed endpoints
└── tests/
    └── contract/
        └── file-api.test.ts           # UPDATED: Frontend contract tests
```

**Structure Decision**: Web application (frontend + backend). Backend uses Service Layer pattern with new S3-related services. Frontend maintains FSD architecture with minimal API client updates. Migration logic is isolated in dedicated services for single-responsibility.

## Phase 0: Outline & Research
1. **Extract unknowns from Technical Context** above:
   - For each NEEDS CLARIFICATION → research task
   - For each dependency → best practices task
   - For each integration → patterns task

2. **Generate and dispatch research agents**:
   ```
   For each unknown in Technical Context:
     Task: "Research {unknown} for {feature context}"
   For each technology choice:
     Task: "Find best practices for {tech} in {domain}"
   ```

3. **Consolidate findings** in `research.md` using format:
   - Decision: [what was chosen]
   - Rationale: [why chosen]
   - Alternatives considered: [what else evaluated]

**Output**: research.md with all NEEDS CLARIFICATION resolved

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

1. **Extract entities from feature spec** → `data-model.md`:
   - Entity name, fields, relationships
   - Validation rules from requirements
   - State transitions if applicable

2. **Generate API contracts** from functional requirements:
   - For each user action → endpoint
   - Use standard REST/GraphQL patterns
   - Output OpenAPI/GraphQL schema to `/contracts/`

3. **Generate contract tests** from contracts:
   - One test file per endpoint
   - Assert request/response schemas
   - Tests must fail (no implementation yet)

4. **Extract test scenarios** from user stories:
   - Each story → integration test scenario
   - Quickstart test = story validation steps

5. **Update agent file incrementally** (O(1) operation):
   - Run `.specify/scripts/powershell/update-agent-context.ps1 -AgentType cursor`
     **IMPORTANT**: Execute it exactly as specified above. Do not add or remove any arguments.
   - If exists: Add only NEW tech from current plan
   - Preserve manual additions between markers
   - Update recent changes (keep last 3)
   - Keep under 150 lines for token efficiency
   - Output to repository root

**Output**: data-model.md, /contracts/*, failing tests, quickstart.md, agent-specific file

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:
1. **Database & Models** (from data-model.md):
   - Create `File` model with validation rules [P]
   - Create `MigrationCheckpoint` model [P]
   - Create `FileQueue` model (optional) [P]
   - Create database migrations for new tables
   - Update existing models (User, Brand, News, Item) with file associations

2. **Contract Tests** (from contracts/*.yaml):
   - Upload file contract test (`upload-file.test.js`) [P]
   - Get file contract test (`get-file.test.js`) [P]
   - Migration status contract test (`migration-status.test.js`) [P]
   - Start migration contract test (`start-migration.test.js`) [P]

3. **Services** (from research.md):
   - Create `S3StorageService` (upload, download, delete, exists) [P]
   - Create `FileQueueService` (enqueue, processQueue) [P]
   - Create `MigrationService` (checkpointed batch migration)

4. **Controllers & Routes**:
   - Create `fileController` (upload, getById, list)
   - Create `migrationController` (start, pause, status, logs, retry)
   - Create `fileRoutes` and `migrationRoutes`

5. **Middleware Updates**:
   - Update `uploadMiddleware` to use memory storage + S3

6. **Integration Tests** (from quickstart.md):
   - S3 upload/download integration test
   - Migration checkpoint resume test
   - Queue resilience test
   - Cleanup automation test

7. **Configuration**:
   - Create `s3Config.js` with AWS SDK client setup
   - Add S3 credentials to `.env.example`
   - Update `.gitignore` for security

8. **Migration Execution**:
   - Create migration script for existing files
   - Create cleanup cron job (7-day retention)

**Ordering Strategy**:
1. **Phase 1 (Parallel)**: Models + Contract tests
2. **Phase 2 (Parallel)**: Services (depends on models)
3. **Phase 3 (Sequential)**: Controllers + Routes (depends on services)
4. **Phase 4 (Parallel)**: Integration tests + Configuration
5. **Phase 5 (Sequential)**: Migration script + Cleanup job

**Estimated Output**: 35-40 numbered, ordered tasks in tasks.md

**Dependencies**:
- AWS SDK v3 (`@aws-sdk/client-s3`) - install first
- Database migrations run before model tests
- Services before controllers before routes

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
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |


## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command)
- [x] Phase 1: Design complete (/plan command)
- [x] Phase 2: Task planning complete (/plan command - describe approach only)
- [x] Phase 3: Tasks generated (/tasks command)
- [ ] Phase 4: Implementation complete
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS
- [x] Post-Design Constitution Check: PASS (no new violations after design)
- [x] All NEEDS CLARIFICATION resolved (Technical Context complete)
- [x] Complexity deviations documented (none - all principles satisfied)

---
*Based on Constitution v2.1.1 - See `/memory/constitution.md`*
