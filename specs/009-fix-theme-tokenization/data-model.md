# Data Model: Theme Tokenization System

**Feature**: Fix Theme Tokenization - Extract Hardcoded Colors to Design Tokens  
**Date**: 2025-10-29  
**Status**: Design Complete

## Overview

This document defines the data structures, types, and relationships for the theme tokenization system. The system manages design tokens, theme configurations, color audit results, and migration tracking.

## Entity Definitions

### 1. DesignToken

**Purpose**: Represents a single semantic color token in the design system

**TypeScript Definition**:
```typescript
interface DesignToken {
  /**
   * Token identifier using flat semantic naming
   * Examples: "text-primary", "bg-surface", "border-default"
   * Pattern: {category}-{semantic-name}
   */
  name: string;
  
  /**
   * CSS color value
   * Formats: hex (#RRGGBB), RGB (rgb(r,g,b)), RGBA (rgba(r,g,b,a))
   * Examples: "#000000", "rgb(0,0,0)", "rgba(0,0,0,0.5)"
   */
  value: string;
  
  /**
   * Token category for organization and validation
   */
  category: 'text' | 'background' | 'border' | 'surface' | 'semantic' | 'opacity';
  
  /**
   * Human-readable description of token purpose
   * Examples: "Primary text color for body content", "Main background for cards and surfaces"
   */
  description: string;
  
  /**
   * Generated Tailwind utility class name
   * Pattern: {css-property}-{token-name}
   * Examples: "text-text-primary", "bg-bg-surface"
   */
  tailwindClass: string;
  
  /**
   * CSS custom property name (optional, for runtime theme switching)
   * Pattern: --color-{token-name}
   * Examples: "--color-text-primary", "--color-bg-surface"
   */
  cssVariable?: string;
}
```

**Validation Rules**:
- `name` MUST match pattern: `^(text|bg|border|surface|semantic|opacity)-[a-z-]+$`
- `name` MUST be unique within a theme
- `value` MUST be valid CSS color (validated via CSS.supports)
- `category` MUST match prefix of `name` (e.g., `text-*` → category: 'text')
- `description` MUST be non-empty
- `tailwindClass` MUST match pattern: `^(text|bg|border)-{name}$`
- `cssVariable` if present MUST match pattern: `^--color-{name}$`

**Examples**:
```typescript
const primaryTextToken: DesignToken = {
  name: 'text-primary',
  value: '#000000',
  category: 'text',
  description: 'Primary text color for headings and body content',
  tailwindClass: 'text-text-primary',
  cssVariable: '--color-text-primary'
};

const surfaceToken: DesignToken = {
  name: 'bg-surface',
  value: '#ffffff',
  category: 'background',
  description: 'Main background color for cards, modals, and elevated surfaces',
  tailwindClass: 'bg-bg-surface',
  cssVariable: '--color-bg-surface'
};

const overlayToken: DesignToken = {
  name: 'bg-overlay-dark',
  value: 'rgba(0, 0, 0, 0.5)',
  category: 'opacity',
  description: 'Semi-transparent dark overlay for modals and tooltips',
  tailwindClass: 'bg-bg-overlay-dark',
  cssVariable: '--color-bg-overlay-dark'
};
```

### 2. ThemeConfiguration

**Purpose**: Collection of all design tokens for a single theme (light/dark)

**TypeScript Definition**:
```typescript
interface ThemeConfiguration {
  /**
   * Theme identifier
   * Current phase: only 'light' implemented
   * Future: 'dark' infrastructure prepared but not populated
   */
  id: 'light' | 'dark';
  
  /**
   * Complete set of design tokens for this theme
   * Key: token name (e.g., "text-primary")
   * Value: DesignToken definition
   */
  tokens: Record<string, DesignToken>;
  
  /**
   * Flag indicating if this theme is currently active
   * Only one theme can be active at a time
   */
  isActive: boolean;
  
  /**
   * Optional theme metadata
   */
  metadata?: {
    displayName: string;      // Human-readable name ("Light Theme")
    description: string;       // Theme description
    createdAt: Date;          // Creation timestamp
    lastModified: Date;       // Last modification timestamp
  };
}
```

**Validation Rules**:
- Only ONE theme can have `isActive: true` at a time
- `tokens` MUST contain at least core semantic tokens:
  - Text: `text-primary`, `text-secondary`, `text-hint`, `text-disabled`
  - Background: `bg-primary`, `bg-secondary`, `bg-surface`
  - Border: `border-default`, `border-strong`, `border-subtle`
- All token names in `tokens` MUST be unique
- All tokens MUST follow DesignToken validation rules

**Example**:
```typescript
const lightTheme: ThemeConfiguration = {
  id: 'light',
  isActive: true,
  tokens: {
    'text-primary': {
      name: 'text-primary',
      value: '#000000',
      category: 'text',
      description: 'Primary text color',
      tailwindClass: 'text-text-primary',
      cssVariable: '--color-text-primary'
    },
    'bg-surface': {
      name: 'bg-surface',
      value: '#ffffff',
      category: 'background',
      description: 'Main surface background',
      tailwindClass: 'bg-bg-surface',
      cssVariable: '--color-bg-surface'
    },
    // ... more tokens
  },
  metadata: {
    displayName: 'Light Theme',
    description: 'Default light theme matching current application appearance',
    createdAt: new Date('2025-10-29'),
    lastModified: new Date('2025-10-29')
  }
};
```

### 3. ColorAuditResult

**Purpose**: Result of automated color extraction from codebase analysis

**TypeScript Definition**:
```typescript
interface ColorAuditResult {
  /**
   * Absolute file path where color was found
   * Example: "/Users/dev/fckfsh-app/frontend/src/features/brand/ui/BrandCard.tsx"
   */
  filePath: string;
  
  /**
   * Line number in file (1-indexed)
   */
  line: number;
  
  /**
   * Column number in file (1-indexed, optional)
   */
  column?: number;
  
  /**
   * Original color value as found in code
   * Examples: "#121212", "bg-white", "rgba(0,0,0,0.5)", "rgb(255,255,255)"
   */
  originalValue: string;
  
  /**
   * Type of color usage detected
   */
  type: 'hex' | 'rgb' | 'rgba' | 'tailwind-utility' | 'css-variable';
  
  /**
   * Suggested replacement token based on semantic analysis
   * Example: "text-primary", "bg-surface"
   */
  suggestedToken: string;
  
  /**
   * Context of color usage (className, style prop, CSS property)
   * Examples: "className", "style.backgroundColor", "css:background-color"
   */
  context: string;
  
  /**
   * Code snippet showing usage (5 lines context)
   */
  snippet?: string;
  
  /**
   * Confidence score for suggested token (0-1)
   * 1.0 = exact semantic match, 0.5 = best guess
   */
  confidence: number;
}
```

**Validation Rules**:
- `filePath` MUST exist in repository
- `line` MUST be > 0 and ≤ file line count
- `originalValue` MUST be valid color value for its type
- `suggestedToken` MUST exist in current theme configuration
- `confidence` MUST be between 0 and 1

**Example**:
```typescript
const auditResult: ColorAuditResult = {
  filePath: '/frontend/src/features/brand/ui/BrandCard.tsx',
  line: 31,
  column: 15,
  originalValue: 'bg-white',
  type: 'tailwind-utility',
  suggestedToken: 'bg-surface',
  context: 'className',
  snippet: `
    28|  return (
    29|    <div
    30|      onClick={!disabled ? onClick : undefined}
    31|      className={\`bg-white p-3 rounded-2xl\`}
    32|    >
  `,
  confidence: 0.95
};
```

### 4. MigrationStatistics

**Purpose**: Track migration progress and coverage metrics

**TypeScript Definition**:
```typescript
interface MigrationStatistics {
  /**
   * Total files analyzed in codebase
   */
  totalFiles: number;
  
  /**
   * Files containing hardcoded colors
   */
  filesWithColors: number;
  
  /**
   * Total instances of hardcoded colors found
   */
  totalColorInstances: number;
  
  /**
   * Color instances successfully migrated to tokens
   */
  migratedInstances: number;
  
  /**
   * Unique color values found (before consolidation)
   */
  uniqueColors: number;
  
  /**
   * Number of tokens created (after consolidation)
   */
  consolidatedToTokens: number;
  
  /**
   * Coverage percentage (migratedInstances / totalColorInstances * 100)
   */
  coveragePercent: number;
  
  /**
   * Breakdown by color type
   */
  typeBreakdown: {
    hex: number;
    rgb: number;
    rgba: number;
    tailwindUtility: number;
    cssVariable: number;
  };
  
  /**
   * Timestamp of analysis
   */
  timestamp: Date;
}
```

**Calculated Fields**:
- `coveragePercent = (migratedInstances / totalColorInstances) * 100`
- Success criteria: `coveragePercent === 100`

**Example**:
```typescript
const stats: MigrationStatistics = {
  totalFiles: 380,
  filesWithColors: 152,
  totalColorInstances: 487,
  migratedInstances: 487,
  uniqueColors: 73,
  consolidatedToTokens: 52,
  coveragePercent: 100,
  typeBreakdown: {
    hex: 215,
    rgb: 18,
    rgba: 34,
    tailwindUtility: 210,
    cssVariable: 10
  },
  timestamp: new Date('2025-10-29T15:30:00Z')
};
```

## Entity Relationships

```
ThemeConfiguration (1) ──< (Many) DesignToken
         │
         │ references
         ▼
ColorAuditResult.suggestedToken ──> DesignToken.name

MigrationStatistics
         │
         │ aggregates
         ▼
ColorAuditResult (Many)
```

**Relationship Rules**:
- Each `DesignToken` belongs to exactly ONE `ThemeConfiguration`
- Each `ColorAuditResult` references ONE `DesignToken` via `suggestedToken`
- `MigrationStatistics` aggregates all `ColorAuditResult` instances
- Token names MUST be unique within a theme but can differ across themes

## State Transitions

### Color Migration Lifecycle

```
┌─────────────┐
│   Detected  │ (ColorAuditResult created)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Analyzed  │ (suggestedToken assigned, confidence scored)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Mapped    │ (Token created/reused from consolidation)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Migrated   │ (Code updated to use token)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Validated  │ (Visual regression test passed)
└─────────────┘
```

### Theme State Transitions

```
┌─────────────┐
│  Inactive   │ (isActive: false)
└──────┬──────┘
       │ activate()
       ▼
┌─────────────┐
│   Active    │ (isActive: true, CSS vars injected)
└──────┬──────┘
       │ deactivate() / switch theme
       ▼
┌─────────────┐
│  Inactive   │
└─────────────┘
```

**Invariants**:
- Exactly ONE theme MUST be active at all times
- Theme switch MUST deactivate old theme before activating new
- Token modifications MUST increment `metadata.lastModified`

## Data Storage

**Configuration (Static)**:
- File: `frontend/src/shared/config/theme-tokens.ts`
- Format: TypeScript const exports
- Version control: Git-tracked
- Build time: Compiled into bundle

**Audit Results (Temporary)**:
- File: `frontend/scripts/audit-results.json` (generated, .gitignore'd)
- Format: JSON array of ColorAuditResult
- Lifecycle: Generated during migration, deleted after completion

**Migration Stats (Reporting)**:
- File: `frontend/scripts/migration-stats.json` (generated, Git-tracked)
- Format: JSON MigrationStatistics
- Purpose: Historical tracking, coverage verification

## Type Safety

**Exported Types** (`frontend/src/shared/config/theme-tokens.ts`):
```typescript
// Export all types for use throughout application
export type {
  DesignToken,
  ThemeConfiguration,
  ColorAuditResult,
  MigrationStatistics
};

// Token name literal type for autocomplete
export type TokenName = keyof typeof lightThemeTokens;

// Token category type
export type TokenCategory = DesignToken['category'];

// Color value type (branded type for safety)
export type ColorValue = string & { __brand: 'ColorValue' };
```

**Usage Example**:
```typescript
import type { TokenName } from '@/shared/config/theme-tokens';

// TypeScript ensures only valid token names
function getTokenValue(name: TokenName): string {
  // autocomplete shows: 'text-primary' | 'bg-surface' | ...
}

getTokenValue('text-primary');  // ✅ Valid
getTokenValue('invalid-token'); // ❌ TypeScript error
```

---

## Validation Summary

**Pre-Migration Checks**:
- ✅ All tokens follow naming convention
- ✅ No duplicate token names within theme
- ✅ All required core tokens defined
- ✅ All token values are valid CSS colors

**Post-Migration Checks**:
- ✅ `coveragePercent === 100` (no hardcoded colors remain)
- ✅ All components compile without TypeScript errors
- ✅ Visual regression tests pass (pixel-perfect match)
- ✅ No console errors in browser

---

**Status**: Data model complete and ready for contract implementation ✅

