# Implementation Plan: Design System & Responsive Layout Standardization

**Branch**: `007-responsive-design-system` | **Date**: 2025-10-19 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `specs/007-responsive-design-system/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path
   → ✅ LOADED: Design system standardization with 5 clarifications
2. Fill Technical Context (scan for NEEDS CLARIFICATION)
   → ✅ COMPLETE: All technologies identified from existing codebase
   → Project Type: web (frontend-focused, FSD architecture)
3. Fill Constitution Check section
   → ✅ COMPLETE: Evaluated against Constitution v1.4.0 (all 10 principles)
4. Evaluate Constitution Check section
   → ✅ PASS: Directly implements Principle X (User Experience Excellence)
   → Update Progress Tracking: Initial Constitution Check PASS
5. Execute Phase 0 → research.md
   → ✅ COMPLETE: Design tokens, Tailwind, responsive patterns, animations
6. Execute Phase 1 → data-model.md, quickstart.md
   → ✅ COMPLETE: Token structure, validation scenarios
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

**Primary Requirement**: Standardize responsive layout and design system across the FCKFSH Telegram Web App to ensure consistent spacing, typography, and visual design while preparing infrastructure for future dark theme support.

**Technical Approach**:
- **Design Tokens**: Two-layer system (Telegram theme tokens + FCKFSH brand tokens) defined in Tailwind config
- **Responsive Breakpoints**: Mobile (<768px), tablet portrait/landscape (768-1024px), desktop (>1024px), wide desktop (≥1600px)
- **Grid System**: Context-aware columns (1/2/3/4) with orientation detection
- **Component Standardization**: Unified spacing (4px scale), typography (8 sizes), shadows (4 levels), animations (iOS-like spring physics)
- **Incremental Migration**: Page-by-page refactoring (Home → Shop → Brands → Shows → Profile → Admin)
- **Zero Breaking Changes**: Visual-only refactoring, no API changes, no data model changes

## Technical Context

**Language/Version**: TypeScript 5.x (frontend), React 18.2  
**Primary Dependencies**: 
- Tailwind CSS 3.3 (design token configuration)
- Framer Motion 12.11 (iOS-like spring physics animations)
- Telegram Web App SDK 8.0 (theme integration)
- Zustand 5.0 (state management)
- React Router DOM 7.6 (routing)

**Storage**: N/A (no data storage, configuration-only changes)  
**Testing**: Vitest 3.2, React Testing Library 16.3 (component tests for responsive behavior)  
**Target Platform**: Telegram Web App (iOS 13+, Android 8+, desktop browsers)  
**Project Type**: web (frontend-focused, existing FSD architecture)

**Performance Goals**: 
- Layout reflow <100ms during resize
- Theme-related CSS <50KB
- Animation transitions <300ms with smooth spring physics
- 0% JavaScript disabled breakage (progressive enhancement)

**Constraints**: 
- Preserve existing visual design (users shouldn't notice "redesign")
- Maintain FSD architecture compliance
- No hardcoded values in components (must use design tokens)
- Hybrid Telegram theme integration (backgrounds follow Telegram, brand colors for interactions)
- Incremental implementation (phased rollout per page)

**Scale/Scope**: 
- 6 main pages to refactor (Home, Shop, Brands, Shows, Profile, Admin)
- ~50 existing components to standardize
- 5 responsive breakpoints (including orientation)
- 7 spacing tokens, 8 typography tokens, 4 shadow levels, 4 animation durations
- 2-layer color system (Telegram theme + FCKFSH brand)

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Feature-Sliced Design (Frontend Architecture)
- ✅ **COMPLIANT** - Maintains FSD structure
- Design tokens in `frontend/src/shared/config/design-tokens.ts`
- Shared components in `frontend/src/shared/ui/`
- No cross-feature imports, clear dependency flow
- All new standardized components follow FSD layers

### Principle II: Modular Monolith Architecture (Backend Architecture)
- ✅ **NOT APPLICABLE** - Frontend-only feature
- No backend changes required
- No API endpoint modifications

### Principle III: TypeScript Migration First
- ✅ **COMPLIANT** - All design token definitions in TypeScript
- Strict typing for theme configuration
- Type-safe component props using design tokens
- No `any` types for color/spacing values

### Principle IV: Test Coverage Mandatory
- ✅ **COMPLIANT** - Component tests required
- Responsive behavior tests at all 5 breakpoints
- Visual regression tests (manual validation via quickstart.md)
- Accessibility tests (focus indicators, contrast ratios)
- Target: 100% coverage for new shared components

### Principle V: Security by Design
- ✅ **COMPLIANT** - No security implications
- Design tokens don't expose sensitive data
- No user input validation required (configuration-only)
- Follows existing CORS and security headers

### Principle VI: Code Quality Standards
- ✅ **COMPLIANT** - Prettier formatting enforced
- ESLint rules for FSD compliance
- No hardcoded magic numbers (all values from tokens)
- Consistent naming: `spacing-md`, `color-primary`, `shadow-elevated`

### Principle VII: Documentation First
- ✅ **COMPLIANT** - Comprehensive documentation
- Design token reference in `frontend/src/shared/config/README.md`
- Component migration guide per page
- Validation scenarios in quickstart.md
- Inline JSDoc for all token definitions

### Principle VIII: Cloud Storage Infrastructure
- ✅ **NOT APPLICABLE** - No file storage involved
- No S3 operations
- No file uploads or downloads

### Principle IX: Operational Excellence
- ✅ **COMPLIANT** - Follows operational standards
- No console.log (use existing Winston if needed)
- Sentry error tracking for layout issues
- CI/CD pipeline validates responsive behavior
- Performance monitoring for layout reflow times

### Principle X: User Experience Excellence
- ✅ **PRIMARY OBJECTIVE** - Directly implements this principle
- ✅ Responsive Design: Mobile-first, 5 breakpoints, orientation-aware
- ✅ Accessibility: WCAG 2.1 AA contrast ratios, visible focus indicators, keyboard navigation
- ✅ Performance: <100ms reflow, <50KB CSS, <300ms animations
- ✅ Visual Design: Consistent spacing scale, typography hierarchy, semantic colors
- ✅ Internationalization: Layout system supports RTL (future)
- ✅ Telegram Integration: Hybrid theme (backgrounds follow Telegram, brand colors for interactions)
- ✅ User Feedback: Visual regression testing, real device validation

**Gate Result**: ✅ **PASS** - This feature is the FLAGSHIP implementation of Principle X

**Constitutional Note**: This feature establishes the foundation for all future UI/UX improvements per Constitution v1.4.0.

## Project Structure

### Documentation (this feature)
```
specs/007-responsive-design-system/
├── spec.md              # Feature specification (COMPLETE)
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command) - ✅ COMPLETE
├── data-model.md        # Phase 1 output (/plan command) - ✅ COMPLETE
├── quickstart.md        # Phase 1 output (/plan command) - ✅ COMPLETE
├── contracts/           # NOT APPLICABLE (UI-only, no API contracts)
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)

```
frontend/
├── src/
│   ├── shared/                    # FSD shared layer (design system home)
│   │   ├── config/
│   │   │   ├── design-tokens.ts   # NEW: Design token definitions
│   │   │   ├── theme.ts           # NEW: Telegram theme integration
│   │   │   └── README.md          # NEW: Design system documentation
│   │   ├── ui/                    # Shared components (to be standardized)
│   │   │   ├── Button/            # UPDATE: Apply design tokens
│   │   │   ├── Card/              # UPDATE: Apply design tokens
│   │   │   ├── Input/             # UPDATE: Apply design tokens
│   │   │   ├── Layout/            # NEW: Responsive layout components
│   │   │   └── Typography/        # NEW: Typography components
│   │   └── lib/
│   │       └── responsive.ts      # NEW: Responsive utilities
│   ├── pages/                     # Pages to refactor (6 pages)
│   │   ├── home/                  # UPDATE: Apply responsive grid
│   │   ├── shop/                  # UPDATE: Apply responsive grid
│   │   ├── brands/                # UPDATE: Apply responsive grid
│   │   ├── shows/                 # UPDATE: Apply responsive grid
│   │   ├── profile/               # UPDATE: Apply responsive grid
│   │   └── admin/                 # UPDATE: Apply responsive grid
│   └── app/
│       └── providers/
│           └── ThemeProvider.tsx  # NEW: Telegram theme context
├── tailwind.config.cjs            # UPDATE: Add design token system
└── tests/
    └── shared/
        └── responsive.test.ts     # NEW: Responsive behavior tests
```

**Structure Decision**: Web application (frontend-focused). This feature enhances the existing FSD architecture in `frontend/src/` with a centralized design system in the `shared/` layer. No backend changes required. All design tokens defined in TypeScript for type safety and IDE support. Tailwind CSS extended with custom design token plugin.

## Phase 0: Outline & Research

No unknowns requiring clarification - all technologies identified from existing codebase. However, best practices research needed for implementation details:

**Research Topics**:
1. **Tailwind CSS Design Tokens**: Custom plugin architecture, theme extension strategies, CSS custom properties vs Tailwind classes
2. **Telegram Theme Integration**: WebApp theme params API, dynamic color updates, CSS variables vs inline styles
3. **Responsive Breakpoints**: Orientation detection in CSS media queries, container queries vs media queries, tablet portrait/landscape distinction
4. **iOS-like Spring Physics**: Framer Motion spring configuration, natural easing curves, performance optimization for mobile
5. **Context-aware Text Overflow**: CSS line-clamp for multi-line ellipsis, single vs multi-line detection, accessibility implications
6. **Two-layer Color System**: Telegram theme variables + brand overrides, CSS cascade strategies, dark theme preparation
7. **FSD Design System Integration**: Shared layer organization, token imports across layers, circular dependency prevention

**Output**: research.md with consolidated findings (✅ COMPLETE - see research.md)

## Phase 1: Design & Contracts

**Note**: This is a frontend design system feature with **NO new API endpoints**. No contracts needed.

**Phase 1 Deliverables**:

1. **data-model.md** - Design token structure (✅ COMPLETE):
   - Color tokens (two-layer: Telegram + FCKFSH brand)
   - Spacing tokens (7 scale: 4px to 64px)
   - Typography tokens (8 sizes: 12px to 40px)
   - Shadow tokens (4 levels: none to large)
   - Border radius tokens (6 levels: 4px to rounded)
   - Motion tokens (4 durations + spring physics config)
   - Breakpoint tokens (5 breakpoints including orientation)
   - Grid tokens (column configs per breakpoint)

2. **quickstart.md** - Validation scenarios (✅ COMPLETE):
   - Scenario 1: Responsive layout validation (6 device sizes)
   - Scenario 2: Spacing consistency check (automated scan)
   - Scenario 3: Color token compliance (no hardcoded colors)
   - Scenario 4: Typography scale validation
   - Scenario 5: Animation smoothness test (spring physics)
   - Scenario 6: Telegram theme integration test
   - Scenario 7: Text overflow behavior (context-aware)
   - Scenario 8: Grid column adaptation (orientation-aware)
   - Scenario 9: Visual regression test (before/after comparison)
   - Scenario 10: Accessibility validation (contrast, focus indicators)

3. **No contracts/** - Not applicable (frontend design system, no API changes)

4. **Agent file update** - Update .cursorrules with design system context

**Output**: data-model.md, quickstart.md (✅ COMPLETE)

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

**Task Generation Strategy**:

**Phase 1: Design Token Foundation** (Sequential - Week 1, Days 1-2)
- T001: Define spacing tokens in TypeScript
- T002: Define typography tokens in TypeScript
- T003: Define color tokens (two-layer system)
- T004: Define shadow elevation tokens
- T005: Define border radius tokens
- T006: Define motion tokens (durations + spring physics)
- T007: Define responsive breakpoint tokens
- T008: Define grid configuration tokens
- T009: Create Tailwind plugin for design tokens
- T010: Configure Tailwind with token system
- T011: Create token documentation (README)

**Phase 2: Telegram Theme Integration** (Sequential - Week 1, Days 3-4)
- T012: Create ThemeProvider component
- T013: Integrate Telegram WebApp theme params
- T014: Create theme context and hooks
- T015: Implement theme change listener
- T016: Create CSS custom properties for Telegram colors
- T017: Test theme switching (light/dark preparation)

**Phase 3: Shared Component Standardization** (Can parallelize - Week 1, Day 5 - Week 2, Day 2)
- T018: [P] Create Layout component (Container, Grid, Stack)
- T019: [P] Create Typography components (Heading, Text, Label)
- T020: [P] Update Button component with tokens
- T021: [P] Update Card component with tokens
- T022: [P] Update Input component with tokens
- T023: [P] Create responsive utilities
- T024: Write component tests for responsive behavior

**Phase 4: Page Migration - Home** (Sequential - Week 2, Days 3-4)
- T025: Audit Home page for hardcoded values
- T026: Replace spacing with token classes
- T027: Replace colors with token classes
- T028: Apply responsive grid to Home page
- T029: Test Home page on 6 device sizes
- T030: Visual regression test Home page

**Phase 5: Page Migration - Shop** (Sequential - Week 2, Day 5)
- T031: Audit Shop page for hardcoded values
- T032: Apply tokens and responsive grid to Shop
- T033: Test Shop page responsiveness
- T034: Visual regression test Shop page

**Phase 6: Page Migration - Brands** (Sequential - Week 3, Day 1)
- T035: Audit Brands page for hardcoded values
- T036: Apply tokens and responsive grid to Brands
- T037: Test Brands page responsiveness
- T038: Visual regression test Brands page

**Phase 7: Page Migration - Shows** (Sequential - Week 3, Day 2)
- T039: Audit Shows page for hardcoded values
- T040: Apply tokens and responsive grid to Shows
- T041: Test Shows page responsiveness
- T042: Visual regression test Shows page

**Phase 8: Page Migration - Profile** (Sequential - Week 3, Day 3)
- T043: Audit Profile page for hardcoded values
- T044: Apply tokens and responsive grid to Profile
- T045: Test Profile page responsiveness
- T046: Visual regression test Profile page

**Phase 9: Page Migration - Admin** (Sequential - Week 3, Day 4)
- T047: Audit Admin page for hardcoded values
- T048: Apply tokens and responsive grid to Admin
- T049: Test Admin page responsiveness
- T050: Visual regression test Admin page

**Phase 10: Animation System** (Sequential - Week 3, Day 5)
- T051: Configure Framer Motion spring presets
- T052: Apply iOS-like animations to transitions
- T053: Test animation performance on mobile
- T054: Document animation patterns

**Phase 11: Final Validation & Documentation** (Sequential - Week 4, Days 1-2)
- T055: Run all 10 quickstart validation scenarios
- T056: Execute automated spacing/color scans
- T057: Test all pages on real devices (iOS, Android)
- T058: Accessibility audit (contrast, focus, keyboard)
- T059: Performance audit (reflow times, CSS size)
- T060: Update design system documentation
- T061: Create migration guide for future components
- T062: Update .cursorrules with design system patterns

**Ordering Strategy**:
- **Foundation first**: Design tokens before components before pages
- **Sequential page migration**: One page at a time to validate approach
- **Parallel component work**: Shared components can be refactored simultaneously
- **Validation after each page**: Prevents regression accumulation
- **Real device testing**: iOS/Android validation before production

**Estimated Output**: 62 numbered, ordered tasks in tasks.md

**Dependencies**:
- Design tokens complete before Tailwind config
- Tailwind config complete before component updates
- Shared components complete before page migration
- Theme integration complete before theme-dependent components
- Each page migration complete before next page starts
- All pages complete before final validation

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following constitutional principles)  
**Phase 5**: Validation (run tests, execute quickstart.md, visual regression testing)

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
- [x] Initial Constitution Check: PASS (implements Principle X directly)
- [x] Post-Design Constitution Check: PASS (no violations introduced)
- [x] All NEEDS CLARIFICATION resolved (5 clarifications completed)
- [x] Complexity deviations documented (N/A - no violations)

**Artifacts Generated**:
- [x] plan.md - This file (implementation plan)
- [x] research.md - Design token and responsive pattern research
- [x] data-model.md - Token structure and grid configuration
- [x] quickstart.md - 10 validation scenarios
- [ ] tasks.md - Task breakdown (to be created by /tasks command)

---
*Based on Constitution v1.4.0 - See `.specify/memory/constitution.md`*
