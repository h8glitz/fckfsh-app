<!--
SYNC IMPACT REPORT
==================
Version: 1.0.0 → 1.1.0
Rationale: MINOR version bump - Principle I significantly updated to reflect completed FSD migration. This is a material expansion documenting the successful architecture transformation from legacy to FSD.

Modified Principles:
- Principle I: "Feature-Sliced Design (Frontend Architecture)" - Updated from 40% migration progress to 100% completed. Removed deprecation warnings (legacy directories now deleted). Added completed migration details.
- Principle III: "TypeScript Migration First" - Updated coverage from 40% to 85% to reflect current state.

Added Sections:
- None (structure preserved)

Removed Sections:
- None (structure preserved)

Templates Status:
- ✅ plan-template.md: Updated Option 2 (Web application) to reflect FSD structure
- ✅ spec-template.md: No changes needed (business requirements layer)
- ✅ tasks-template.md: No changes needed (already supports FSD paths)
- ✅ All command files verified - no outdated CLAUDE-specific references found

Follow-up TODOs:
- [x] Complete FSD migration (DONE - 2025-10-13)
- [x] Delete legacy components/ directory (DONE - 2025-10-13)
- [x] Delete legacy context/ directory (DONE - 2025-10-13)
- [ ] Add Prettier configuration (still pending)
- [ ] Setup comprehensive test framework (Jest/Vitest coverage at 0%)
- [ ] Configure GitHub Actions CI/CD (still pending)
-->

# FCKFSH Constitution

## Core Principles

### I. Feature-Sliced Design (Frontend Architecture)

**Frontend MUST follow FSD methodology (✅ MIGRATION COMPLETED):**
- Code organized into layers: `app/`, `pages/`, `widgets/`, `features/`, `entities/`, `shared/`
- Each feature is self-contained with `ui/`, `model/`, `api/` subdirectories
- Clear dependency flow: shared ← entities ← features ← widgets ← pages ← app
- No cross-feature imports (only through shared/entities)
- Legacy `components/` and `context/` directories have been **fully removed** (2025-10-13)

**Migration Achievements:**
- ✅ 16 legacy components migrated to FSD structure (TypeScript)
- ✅ 3 legacy contexts replaced with Zustand stores
- ✅ 100% FSD-compliant imports (`@/features/`, `@/shared/`, etc.)
- ✅ Zero legacy imports from deleted directories
- ✅ Complete TypeScript migration for all migrated components

**Rationale:** FSD provides scalability, maintainability, and clear separation of concerns. The successful 100% migration proves this architecture's value for the growing application. All future frontend development MUST maintain FSD compliance.

### II. Service Layer Pattern (Backend Architecture)

**Backend MUST maintain clear architectural layers:**
- Routes → Controllers → Services → Models → Database
- Controllers are thin (orchestration only, no business logic)
- Business logic resides in Service classes
- Reusable utilities in `utils/`, configuration in `constants/`
- Middleware for cross-cutting concerns (auth, validation, error handling)
- `asyncHandler()` wrapper for all async controller methods

**Rationale:** The successful brandController refactor (818→229 lines, 3.5x reduction) proves this pattern's value. All controllers MUST follow this standard.

### III. TypeScript Migration First (NON-NEGOTIABLE)

**All new frontend code MUST be TypeScript:**
- Files: `.tsx` for components, `.ts` for logic/types
- Strict mode enabled (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)
- Explicit types for props, state, API responses
- No `any` types without justification comment
- Barrel exports (`index.ts`) for public API

**Existing JavaScript code:**
- Must be converted to TypeScript when touched for features
- Migration status tracked in `MIGRATION_PLAN.md`

**Current Coverage:** 85% TypeScript (up from 40% baseline). Target: 100% for all feature code.

**Rationale:** TypeScript prevents runtime errors, improves IDE support, and serves as live documentation. The FSD migration demonstrated TypeScript's value - all 16 migrated components are now fully typed.

### IV. Test Coverage Mandatory

**Testing requirements by layer:**

**Backend:**
- Unit tests: All service methods (Jest + Supertest)
- Integration tests: All API endpoints with database
- Target coverage: ≥70% lines, ≥80% services

**Frontend:**
- Component tests: Critical user flows (Vitest + React Testing Library)
- Integration tests: Feature interactions
- UI documentation: Storybook for shared components
- Target coverage: ≥60% lines, 100% critical paths

**TDD workflow (ENFORCED):**
1. Write failing test
2. User approval
3. Implement to pass test
4. Refactor with passing tests

**Current state:** 0% coverage is unacceptable. First priority: contract tests for new features.

**Rationale:** Tests are executable documentation and regression safety. No untested code reaches production.

### V. Security by Design

**Security requirements (NON-NEGOTIABLE):**

**Authentication & Authorization:**
- JWT tokens for all authenticated requests
- Telegram OAuth as primary auth mechanism
- Password hashing via bcrypt (salt rounds ≥10)
- Role-Based Access Control (RBAC) enforced via middleware
- Token expiration and refresh strategy documented

**Data Protection:**
- Input validation on ALL user inputs (server-side mandatory)
- SQL injection prevention via Sequelize ORM (no raw queries without escaping)
- XSS prevention: sanitize user content before display
- CORS properly configured for allowed origins only

**Secure Development:**
- No secrets in code (use `.env`, never commit)
- File upload validation: size limits (50MB) and type whitelist
- Rate limiting on authentication endpoints (planned: Redis-based)
- HTTPS required in production

**Rationale:** Security violations damage user trust irrecoverably. Defense-in-depth approach is mandatory.

### VI. Code Quality Standards

**Code style (ENFORCED via tooling):**

**Backend (Node.js):**
- 2 spaces indentation, semicolons required
- CommonJS modules (`require`/`module.exports`)
- Naming: `camelCase` for functions/variables, `PascalCase` for classes/controllers
- ESLint configuration required (currently missing—TODO)

**Frontend (React + TypeScript):**
- 2 spaces indentation
- ES Modules (`import`/`export`)
- Naming: `PascalCase` for components, `camelCase` for hooks/functions
- ESLint configured with React rules (active)
- Prettier for auto-formatting (TODO: add config)
- FSD layer structure strictly enforced

**Code organization:**
- One file, one responsibility
- Functions ≤50 lines (exceptions justified in comments)
- Avoid code duplication (DRY principle)
- Meaningful names (no `temp`, `data`, `handler` without context)

**Rationale:** Consistent style reduces cognitive load. Automated tooling prevents style debates.

### VII. Documentation First

**Documentation requirements:**

**Code-level:**
- Complex logic MUST have explanatory comments
- Public APIs MUST have JSDoc/TSDoc
- Type definitions serve as inline documentation (TypeScript)

**Project-level:**
- `README.md`: Project overview, setup, quick start
- `DATABASE-STRUCTURE.md`: Schema documentation (exists, keep updated)
- `MIGRATION_PLAN.md`: FSD migration tracking (✅ completed 2025-10-13)
- `FSD_MIGRATION_FINAL_REPORT.md`: Migration completion report (✅ created 2025-10-13)
- API documentation: Swagger/OpenAPI (TODO: implement)

**Feature-level:**
- Specs in `.specify/specs/[feature]/` using spec-template.md
- Implementation plans follow plan-template.md
- Task breakdowns use tasks-template.md

**Rationale:** Documentation scales knowledge across team and time. Future developers (including future you) need context.

## Technology Stack & Dependencies

**Approved Technologies:**

**Backend:**
- Runtime: Node.js (LTS versions only)
- Framework: Express.js ^4.19
- ORM: Sequelize ^6.35
- Database: PostgreSQL ^8.11
- Authentication: jsonwebtoken ^9.0, bcrypt ^5.1
- File uploads: multer ^1.4
- Telegram: telegraf ^4.16, telegram ^2.19
- Scheduler: node-cron ^4.1
- Logging: morgan ^1.10

**Frontend:**
- Library: React ^18.2
- Bundler: Vite ^6.3 (with SWC plugin)
- Router: react-router-dom ^7.6
- State: Zustand ^5.0 (replaced Context API)
- 3D: @babylonjs/core ^6.49
- Styling: Tailwind CSS ^3.3
- Animation: framer-motion ^12.11
- i18n: i18next ^25.2
- HTTP: axios ^1.10
- Telegram: @twa-dev/sdk ^8.0

**Dependency rules:**
- Major version updates require team discussion
- Security patches applied immediately
- Unused dependencies removed during refactors
- Monorepo considered if ≥3 independent services emerge

**Rationale:** Standardized stack reduces context switching and simplifies onboarding.

## Development Workflow & Git Flow

**Branch Strategy:**
- `main`: Production-ready code (protected, no direct pushes)
- `dev`: Integration branch (current development)
- `feature/[ticket-id]-description`: Feature branches (merge to dev via PR)

**Commit Convention:**
- Format: `<type>(<scope>): <message>` (Conventional Commits)
- Types: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`
- Examples:
  - `feat(auth): add Telegram OAuth integration`
  - `fix(shop): prevent duplicate item purchases`
  - `refactor(brands): extract service layer`
  - `docs: update DATABASE-STRUCTURE.md`
  - `chore: complete FSD migration (100%)`

**Pull Request Requirements:**
1. Description explains WHAT and WHY
2. Screenshots for UI changes
3. Testing evidence (manual or automated)
4. Migration impact documented if DB touched
5. Code review approval from ≥1 team member
6. CI checks pass (TODO: implement GitHub Actions)

**Code Review Checklist:**
- ✅ Follows constitution principles
- ✅ FSD architecture compliance (for frontend)
- ✅ No console.logs/debugger in production code
- ✅ Error handling present
- ✅ Security: validated inputs, no secrets
- ✅ Tests added/updated
- ✅ Documentation updated

**Release Process:**
- Semantic versioning: MAJOR.MINOR.PATCH
- CHANGELOG.md updated per release
- Database migrations tested on staging before production
- Rollback plan documented for breaking changes

**Rationale:** Structured workflow prevents production incidents and knowledge silos.

## Governance

### Amendment Process

1. **Proposal**: Submit PR to `.specify/memory/constitution.md`
2. **Discussion**: Team reviews impact on existing code/processes
3. **Migration Plan**: If changes affect existing code, plan refactor
4. **Approval**: Requires consensus (blocking concerns must be resolved)
5. **Versioning**:
   - MAJOR: Principle removal or incompatible change
   - MINOR: New principle or section added, or existing principle materially expanded
   - PATCH: Clarifications, typos, formatting

### Compliance Review

- All PRs MUST pass constitution check (see plan-template.md)
- Violations require justification in PR description
- If no simpler alternative exists, document in "Complexity Tracking"
- Repeated violations trigger architecture discussion

### Enforcement

- Automated: ESLint, TypeScript compiler, CI/CD gates
- Manual: Code review checklist, periodic audits
- Escalation: Architecture decisions block merges if constitutional

### Exceptions

Temporary deviations allowed ONLY when:
- Emergency hotfix (document debt, schedule fix)
- External dependency limitation (document workaround)
- Performance critical (benchmark justification required)

**All exceptions MUST**:
- Be documented in code comments
- Referenced in issue tracker
- Scheduled for resolution

### Continuous Improvement

Constitution reviewed quarterly or when:
- Technology landscape shifts (framework major versions)
- Team grows ≥3x
- Production incidents reveal gaps
- Major architectural milestones achieved (e.g., FSD migration completion)

**Version**: 1.1.0 | **Ratified**: 2025-10-01 | **Last Amended**: 2025-10-13
