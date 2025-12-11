# Implementation Plan: Fix Theme Tokenization - Extract Hardcoded Colors to Design Tokens

**Branch**: `009-fix-theme-tokenization` | **Date**: 2025-10-29 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/009-fix-theme-tokenization/spec.md`

## Execution Flow (/plan command scope)
```
1. Load feature spec from Input path ✓
2. Fill Technical Context ✓
3. Fill the Constitution Check section ✓
4. Evaluate Constitution Check section ✓
5. Execute Phase 0 → research.md ✓
6. Execute Phase 1 → contracts, data-model.md, quickstart.md, agent file ✓
7. Re-evaluate Constitution Check ✓
8. Plan Phase 2 → Describe task generation approach ✓
9. STOP - Ready for /tasks command ✓
```

## Summary

**Primary Requirement**: Extract all hardcoded color values from frontend components and replace them with a centralized design token system using flat semantic naming convention.

**Technical Approach**: 
1. Audit all components to extract hardcoded colors (hex, RGB, Tailwind utilities)
2. Consolidate similar shades into unified token values
3. Create semantic design tokens using Tailwind CSS theme extension
4. Integrate tokens into Tailwind configuration for type-safe usage
5. Refactor all components to use tokens instead of hardcoded values
6. Validate visual parity through automated screenshot comparison
7. Establish infrastructure for future dark theme without implementing it

**Scope**: ~380 frontend files need analysis; estimated 100-150 components with color usage

## Technical Context

**Language/Version**: TypeScript 5.x (frontend), Node.js LTS (tooling)
**Primary Dependencies**: 
- React 18.2
- Tailwind CSS 3.3
- Vite 6.3
- Vitest 3.2 (testing)

**Storage**: N/A (configuration-only feature)

**Testing**: 
- Vitest + React Testing Library (component tests)
- Visual regression testing (screenshot comparison)
- Manual validation (pixel-perfect verification)

**Target Platform**: Telegram Web App (mobile-first, iOS Safari + Android Chrome)

**Project Type**: Web application (frontend + backend, FSD architecture)

**Performance Goals**: 
- Zero runtime performance impact vs. hardcoded approach
- Build time increase <5% (token processing overhead)
- Bundle size increase <2KB (token definitions)

**Constraints**:
- Zero visual changes allowed (pixel-perfect match required)
- Must preserve existing responsive behavior
- Must not break any existing component functionality
- One-phase migration (no gradual rollout)
- Must work in both TSX/JSX and CSS stylesheets

**Scale/Scope**:
- ~380 TypeScript/TSX files in frontend
- Estimated 100-150 components with color usage
- ~50-70 unique semantic tokens needed
- ~200-300 color replacement locations

## Constitution Check
*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Feature-Sliced Design (Frontend Architecture) ✅
- [x] Token definitions will be in `frontend/src/shared/config/theme-tokens.ts`
- [x] Token utilities in `frontend/src/shared/lib/`
- [x] No cross-layer violations (tokens are in shared layer, accessible to all)
- [x] Follows FSD dependency flow (shared ← entities ← features ← widgets ← pages ← app)

### Principle III: TypeScript Migration First ✅
- [x] All new code (token definitions, utilities) will be TypeScript
- [x] Type-safe token access through TypeScript definitions
- [x] No `any` types in token system
- [x] Strict mode compliance for all new files

### Principle IV: Test Coverage Mandatory ✅
- [x] Component tests validate token usage (sample components)
- [x] Visual regression tests ensure pixel-perfect match
- [x] Integration tests verify Tailwind CSS generates correct classes
- [x] Manual testing checklist for all critical pages
- Target: 100% coverage of token system utilities, sample component tests

### Principle V: Security by Design ✅
- [x] No security implications (CSS/design only)
- [x] No user input involved
- [x] No backend changes required

### Principle VI: Code Quality Standards ✅
- [x] Prettier formatting enforced
- [x] ESLint compliance for all new files
- [x] Consistent naming: flat semantic convention (`text-primary`, `bg-surface`)
- [x] No code duplication (centralized token definitions)

### Principle VII: Documentation First ✅
- [x] Token catalog documentation (all available tokens with use cases)
- [x] Migration guide for future dark theme
- [x] Component refactoring examples
- [x] TSDoc comments for all token utilities

### Principle X: User Experience Excellence ✅
- [x] **Zero visual changes** (maintains exact current appearance)
- [x] **Responsive behavior preserved** (no layout breaks)
- [x] **Accessibility maintained** (existing color contrast ratios preserved)
- [x] **Performance neutral** (no runtime impact vs hardcoded)
- [x] **Telegram theme ready** (infrastructure for integration, tokens override for now)

### Constitutional Violations: **NONE**

**Current Tech Debt (will be FIXED by this feature)**:
- 100-150 components with hardcoded colors (`bg-[#121212]`, `text-[#4a4a4a]`)
- 50+ Tailwind color utility classes (`bg-white`, `text-gray-400`)
- Inconsistent color shades (e.g., `#4a4a4a`, `#494949`, `#4b4b4b`)
- No centralized color management system

## Project Structure

### Documentation (this feature)
```
specs/009-fix-theme-tokenization/
├── spec.md              # Feature specification (complete)
├── plan.md              # This file (/plan command output)
├── research.md          # Phase 0 output (/plan command)
├── data-model.md        # Phase 1 output (/plan command)
├── quickstart.md        # Phase 1 output (/plan command)
├── contracts/           # Phase 1 output (/plan command)
│   └── theme-tokens.schema.ts  # Token type definitions
└── tasks.md             # Phase 2 output (/tasks command - NOT created by /plan)
```

### Source Code (repository root)
```
frontend/
├── src/
│   ├── shared/                  # FSD Shared Layer
│   │   ├── config/
│   │   │   └── theme-tokens.ts  # NEW: Design token definitions
│   │   ├── lib/
│   │   │   ├── theme.ts         # EXISTING: Telegram theme integration
│   │   │   └── token-utils.ts   # NEW: Token utility functions
│   │   └── ui/                  # Existing shared components (to be refactored)
│   │
│   ├── features/                # 100+ components to refactor
│   ├── widgets/                 # Components to refactor
│   ├── pages/                   # Components to refactor
│   └── app/                     # App-level configuration
│
├── tailwind.config.cjs          # MODIFIED: Add token integration
└── tests/
    └── visual-regression/       # NEW: Screenshot comparison tests
```

**Structure Decision**: Web application (frontend + backend). Feature impacts frontend only. Follows FSD architecture with tokens in `shared/config/` layer accessible to all layers above.

## Phase 0: Outline & Research
*Status: In Progress*

### Research Tasks

1. **Color Extraction Methodology**
   - Task: Research automated tools for extracting hardcoded colors from React/TSX codebase
   - Tools to evaluate: AST parsers (TypeScript Compiler API), regex patterns, grep-based analysis
   - Output: Recommended approach for comprehensive color audit

2. **Tailwind CSS Theme Extension Best Practices**
   - Task: Research best practices for extending Tailwind with custom semantic tokens
   - Focus: Type-safe token access, CSS variable generation, JIT compiler compatibility
   - Evaluate: `tailwind.config` theme extension vs CSS custom properties vs CSS-in-JS
   - Output: Recommended integration approach

3. **Visual Regression Testing Tools**
   - Task: Research visual regression testing solutions for React applications
   - Tools to evaluate: Playwright (screenshot comparison), Percy, Chromatic, BackstopJS
   - Requirements: CLI-friendly, pixel-perfect comparison, CI/CD compatible
   - Output: Recommended tool + setup approach

4. **Opacity Token Patterns**
   - Task: Research patterns for opacity handling in design token systems
   - Evaluate: Predefined RGBA tokens vs composable opacity utilities vs Tailwind opacity modifiers
   - Use cases: Overlays, disabled states, hover effects
   - Output: Recommended pattern (hybrid approach from clarifications)

5. **Color Consolidation Algorithm**
   - Task: Research algorithms for detecting perceptually similar colors
   - Evaluate: Delta E (CIE76/2000), RGB distance, HSL comparison
   - Threshold: Imperceptible difference (~Delta E < 2.0)
   - Output: Recommended algorithm for shade consolidation

### Output File

**File**: `research.md`

**Format**:
```markdown
# Theme Tokenization Research

## 1. Color Extraction Methodology
**Decision**: [chosen approach]
**Rationale**: [why chosen]
**Alternatives Considered**: [what else evaluated]
**Implementation Notes**: [specific steps]

## 2. Tailwind CSS Theme Extension
[same format]

## 3. Visual Regression Testing
[same format]

## 4. Opacity Token Patterns
[same format]

## 5. Color Consolidation Algorithm
[same format]
```

*Research will be completed in Phase 0 execution*

## Phase 1: Design & Contracts
*Prerequisites: research.md complete*

### 1. Data Model

**File**: `data-model.md`

**Entities**:

```typescript
/**
 * Design Token Definition
 * Represents a single semantic color token in the system
 */
interface DesignToken {
  // Token identifier (e.g., "text-primary", "bg-surface")
  name: string;
  
  // CSS color value (hex, RGB, or RGBA)
  value: string;
  
  // Token category for organization
  category: 'text' | 'background' | 'border' | 'surface' | 'semantic' | 'opacity';
  
  // Semantic description of token purpose
  description: string;
  
  // Tailwind class name generated (e.g., "text-text-primary")
  tailwindClass: string;
  
  // CSS custom property name (e.g., "--color-text-primary")
  cssVariable?: string;
}

/**
 * Theme Configuration
 * Collection of all tokens for a single theme (light/dark)
 */
interface ThemeConfiguration {
  // Theme identifier
  id: 'light' | 'dark';
  
  // Complete token set for this theme
  tokens: Record<string, DesignToken>;
  
  // Flag for active theme
  isActive: boolean;
}

/**
 * Color Audit Result
 * Result of automated color extraction from codebase
 */
interface ColorAuditResult {
  // File path where color was found
  filePath: string;
  
  // Line number
  line: number;
  
  // Original color value (e.g., "#121212", "bg-white")
  originalValue: string;
  
  // Type of color usage
  type: 'hex' | 'rgb' | 'rgba' | 'tailwind-utility' | 'css-variable';
  
  // Suggested replacement token
  suggestedToken: string;
  
  // Context (className, style prop, etc.)
  context: string;
}

/**
 * Migration Statistics
 * Tracking migration progress and coverage
 */
interface MigrationStatistics {
  // Total files analyzed
  totalFiles: number;
  
  // Files with hardcoded colors
  filesWithColors: number;
  
  // Total color instances found
  totalColorInstances: number;
  
  // Color instances migrated
  migratedInstances: number;
  
  // Unique colors found
  uniqueColors: number;
  
  // Consolidated to tokens
  consolidatedToTokens: number;
  
  // Coverage percentage
  coveragePercent: number;
}
```

**Validation Rules**:
- Token names MUST follow flat semantic convention (no dots, no prefixes)
- Token values MUST be valid CSS color values
- No duplicate token names within a theme
- All Tailwind classes MUST be generated from tokens
- Category MUST match token name prefix (`text-*`, `bg-*`, etc.)

**State Transitions**:
```
Color Audit → Token Mapping → Component Refactoring → Validation → Complete
     ↓              ↓                  ↓                  ↓            ↓
  Extracted    Tokens Defined    Code Updated      Tests Pass    Deployed
```

### 2. API Contracts

**File**: `contracts/theme-tokens.schema.ts`

```typescript
/**
 * Contract: Theme Token System
 * Defines the public API for accessing and using design tokens
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type TokenCategory = 'text' | 'background' | 'border' | 'surface' | 'semantic' | 'opacity';

export type ThemeId = 'light' | 'dark';

export interface TokenDefinition {
  value: string;
  description: string;
  category: TokenCategory;
}

export interface ThemeTokens {
  light: Record<string, TokenDefinition>;
  dark?: Record<string, TokenDefinition>; // Infrastructure only, not implemented
}

// ============================================================================
// PUBLIC API CONTRACT
// ============================================================================

/**
 * Get token value for current theme
 * @param tokenName - Semantic token name (e.g., "text-primary")
 * @returns CSS color value
 */
export function getTokenValue(tokenName: string): string;

/**
 * Get all tokens for a category
 * @param category - Token category
 * @returns Record of token names to definitions
 */
export function getTokensByCategory(category: TokenCategory): Record<string, TokenDefinition>;

/**
 * Get Tailwind class name for a token
 * @param tokenName - Semantic token name
 * @returns Tailwind utility class (e.g., "text-text-primary")
 */
export function getTailwindClass(tokenName: string): string;

/**
 * Validate token exists in current theme
 * @param tokenName - Token name to validate
 * @returns Boolean indicating if token exists
 */
export function isValidToken(tokenName: string): boolean;

// ============================================================================
// TAILWIND INTEGRATION CONTRACT
// ============================================================================

/**
 * Tailwind configuration theme extension
 * Must be added to tailwind.config.cjs
 */
export interface TailwindThemeExtension {
  colors: Record<string, string>;
  extend: {
    // Additional token categories if needed
  };
}

/**
 * Generate Tailwind theme extension from tokens
 * @returns Tailwind theme configuration object
 */
export function generateTailwindTheme(): TailwindThemeExtension;
```

### 3. Contract Tests

**File**: `frontend/tests/contract/theme-tokens.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import {
  getTokenValue,
  getTokensByCategory,
  getTailwindClass,
  isValidToken,
  generateTailwindTheme
} from '@/shared/lib/token-utils';

describe('Theme Token System - Contract Tests', () => {
  describe('getTokenValue', () => {
    it('should return CSS color value for valid token', () => {
      // This test MUST fail until implementation
      const value = getTokenValue('text-primary');
      expect(value).toMatch(/^#[0-9A-Fa-f]{6}$/); // Valid hex color
    });

    it('should throw error for invalid token', () => {
      expect(() => getTokenValue('invalid-token')).toThrow();
    });
  });

  describe('getTokensByCategory', () => {
    it('should return all text tokens', () => {
      const tokens = getTokensByCategory('text');
      expect(Object.keys(tokens).length).toBeGreaterThan(0);
      expect(Object.keys(tokens).every(key => key.startsWith('text-'))).toBe(true);
    });

    it('should return all background tokens', () => {
      const tokens = getTokensByCategory('background');
      expect(Object.keys(tokens).length).toBeGreaterThan(0);
      expect(Object.keys(tokens).every(key => key.startsWith('bg-'))).toBe(true);
    });
  });

  describe('getTailwindClass', () => {
    it('should generate correct Tailwind class for text token', () => {
      const className = getTailwindClass('text-primary');
      expect(className).toBe('text-text-primary');
    });

    it('should generate correct Tailwind class for background token', () => {
      const className = getTailwindClass('bg-surface');
      expect(className).toBe('bg-bg-surface');
    });
  });

  describe('isValidToken', () => {
    it('should return true for valid tokens', () => {
      expect(isValidToken('text-primary')).toBe(true);
      expect(isValidToken('bg-surface')).toBe(true);
      expect(isValidToken('border-default')).toBe(true);
    });

    it('should return false for invalid tokens', () => {
      expect(isValidToken('nonexistent-token')).toBe(false);
      expect(isValidToken('')).toBe(false);
    });
  });

  describe('generateTailwindTheme', () => {
    it('should generate valid Tailwind theme extension', () => {
      const theme = generateTailwindTheme();
      expect(theme).toHaveProperty('colors');
      expect(typeof theme.colors).toBe('object');
      expect(Object.keys(theme.colors).length).toBeGreaterThan(0);
    });

    it('should include all semantic tokens in theme', () => {
      const theme = generateTailwindTheme();
      expect(theme.colors).toHaveProperty('text-primary');
      expect(theme.colors).toHaveProperty('bg-surface');
      expect(theme.colors).toHaveProperty('border-default');
    });
  });
});
```

**File**: `frontend/tests/integration/theme-migration.test.ts`

```typescript
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { BrandCard } from '@/features/brand/ui/BrandCard';

describe('Theme Migration - Integration Tests', () => {
  it('should render BrandCard with token-based colors (visual parity)', () => {
    const mockBrand = {
      id: 1,
      name: 'Test Brand',
      description: 'Test Description',
      logo: null,
      membersCount: 5,
      maxMembers: 10
    };

    const { container } = render(<BrandCard brand={mockBrand} />);
    
    // Verify component renders without errors
    expect(container.firstChild).toBeInTheDocument();
    
    // Verify no hardcoded color values in computed styles
    const cardElement = container.firstChild as HTMLElement;
    const computedStyle = window.getComputedStyle(cardElement);
    
    // Should use token values, not hardcoded #fff or #000
    expect(computedStyle.backgroundColor).not.toBe('rgb(255, 255, 255)'); // Not hardcoded white
    expect(computedStyle.color).toBeDefined();
  });

  // Additional integration tests for other refactored components
});
```

### 4. Quickstart Test Scenario

**File**: `quickstart.md`

```markdown
# Theme Tokenization - Quickstart Validation

## Prerequisites
- Node.js LTS installed
- Repository cloned
- Dependencies installed (`npm install` in frontend/)

## Test Scenario: Verify Token System Works End-to-End

### Step 1: Verify Token Definitions Exist
\`\`\`bash
# Check token file exists
ls frontend/src/shared/config/theme-tokens.ts

# Expected: File exists with token exports
\`\`\`

### Step 2: Run Contract Tests
\`\`\`bash
cd frontend
npm run test -- theme-tokens.test.ts

# Expected: All contract tests PASS
\`\`\`

### Step 3: Verify Tailwind Integration
\`\`\`bash
# Check Tailwind config includes tokens
cat frontend/tailwind.config.cjs | grep "theme-tokens"

# Expected: Token import and theme extension present
\`\`\`

### Step 4: Build Application
\`\`\`bash
cd frontend
npm run build

# Expected: Build succeeds, no errors
# Expected: Build time <5% increase from baseline
\`\`\`

### Step 5: Visual Validation (Manual)
\`\`\`bash
cd frontend
npm run dev
\`\`\`

1. Open browser to `http://localhost:5173`
2. Navigate to `/brands` page
3. **Verify**: BrandCard components look identical to pre-migration
4. **Verify**: No visual glitches or color mismatches
5. Open DevTools → Inspect BrandCard element
6. **Verify**: Computed styles use CSS custom properties (e.g., `var(--color-text-primary)`)
7. **Verify**: No hardcoded hex values in inline styles

### Step 6: Run Visual Regression Tests
\`\`\`bash
cd frontend
npm run test:visual

# Expected: All screenshot comparisons PASS (<0.1% pixel difference)
\`\`\`

### Step 7: Verify Token Coverage
\`\`\`bash
# Run audit script to check for remaining hardcoded colors
node scripts/audit-colors.js

# Expected: 0 hardcoded colors found
# Expected: 100% token coverage
\`\`\`

## Success Criteria
- ✅ All contract tests pass
- ✅ Build succeeds with <5% time increase
- ✅ Visual regression tests pass (pixel-perfect match)
- ✅ Manual inspection shows no visual differences
- ✅ DevTools shows CSS custom properties in use
- ✅ Token coverage audit shows 100% compliance
- ✅ No hardcoded color values remain in codebase

## Rollback Plan
If validation fails:
1. Revert branch to pre-migration commit
2. Analyze failure cause (screenshot diffs, test failures)
3. Fix issues in isolated branch
4. Re-run quickstart validation
```

### 5. Agent Context Update

Will be executed after Phase 1 artifacts are complete using:
```powershell
.\.specify\scripts\powershell\update-agent-context.ps1 -AgentType cursor
```

This will update `.cursorrules` with:
- New token system architecture
- Token naming conventions
- Integration patterns
- Migration status

## Phase 2: Task Planning Approach
*This section describes what the /tasks command will do - DO NOT execute during /plan*

### Task Generation Strategy

**Source Documents**:
- `data-model.md` → Model creation tasks
- `contracts/theme-tokens.schema.ts` → Contract implementation tasks
- `quickstart.md` → Validation tasks
- Feature spec requirements → Audit and refactoring tasks

**Task Categories**:

1. **Setup & Infrastructure** (5-7 tasks)
   - Create token definition file structure
   - Setup Tailwind integration
   - Create utility functions
   - Setup visual regression testing

2. **Color Audit & Analysis** (3-5 tasks)
   - Automated color extraction
   - Shade consolidation analysis
   - Token mapping generation
   - Coverage reporting

3. **Token Implementation** (4-6 tasks)
   - Define core semantic tokens
   - Create Tailwind theme extension
   - Implement token utilities
   - Contract test implementation

4. **Component Refactoring** (30-50 tasks, parallelizable)
   - Refactor shared/ui components [P]
   - Refactor features/* components [P]
   - Refactor widgets/* components [P]
   - Refactor pages/* components [P]
   - Each major component gets separate task for parallel execution

5. **Validation & Testing** (5-8 tasks)
   - Visual regression test setup
   - Screenshot baseline capture
   - Pixel-perfect comparison
   - Manual validation checklist
   - Coverage audit

6. **Documentation** (3-4 tasks)
   - Token catalog documentation
   - Migration guide for dark theme
   - Component refactoring examples
   - Update architecture docs

**Ordering Strategy**:
1. Setup tasks (sequential foundation)
2. Audit tasks (must complete before refactoring)
3. Token implementation (must complete before component refactoring)
4. Component refactoring (parallelizable [P] across features)
5. Validation (after all refactoring complete)
6. Documentation (can run in parallel with validation)

**Parallelization Markers**:
- Component refactoring tasks marked [P] (can run simultaneously)
- Each FSD feature folder gets independent refactoring task
- Validation tasks can run in parallel after refactoring complete

**Estimated Output**: 50-70 numbered, ordered tasks in tasks.md

**IMPORTANT**: This phase is executed by the /tasks command, NOT by /plan

## Phase 3+: Future Implementation
*These phases are beyond the scope of the /plan command*

**Phase 3**: Task execution (/tasks command creates tasks.md)  
**Phase 4**: Implementation (execute tasks.md following TDD workflow)  
**Phase 5**: Validation (run quickstart.md, visual regression tests, coverage audit)

## Complexity Tracking
*Fill ONLY if Constitution Check has violations that must be justified*

**No constitutional violations identified. This feature aligns with all constitutional principles.**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |

## Progress Tracking
*This checklist is updated during execution flow*

**Phase Status**:
- [x] Phase 0: Research complete (/plan command) ✅ → research.md created
- [x] Phase 1: Design complete (/plan command) ✅ → data-model.md, contracts/, quickstart.md, .cursorrules created
- [x] Phase 2: Task planning described (/plan command) ✅ → Strategy documented above
- [x] Phase 3: Tasks generated (/tasks command) ✅ → tasks.md created (63 tasks)
- [ ] Phase 4: Implementation complete → **Next: Execute tasks T001-T063**
- [ ] Phase 5: Validation passed

**Gate Status**:
- [x] Initial Constitution Check: PASS (no violations)
- [x] Post-Design Constitution Check: PASS ✅ (re-evaluated after Phase 1, no new violations)
- [x] All NEEDS CLARIFICATION resolved (verified in spec clarifications section)
- [x] Complexity deviations documented (none required)

**Artifacts Created**:
- ✅ `plan.md` - Implementation plan (this file)
- ✅ `research.md` - Research findings and technical decisions
- ✅ `data-model.md` - Entity definitions and data structures
- ✅ `contracts/theme-tokens.schema.ts` - API contract and type definitions
- ✅ `quickstart.md` - End-to-end validation guide
- ✅ `tasks.md` - Task breakdown (63 tasks across 6 phases)
- ✅ `.cursor/rules/specify-rules.mdc` - Updated agent context

---
*Based on Constitution v1.4.0 - See `.specify/memory/constitution.md`*
