/**
 * Theme Token System - API Contract
 * 
 * This file defines the public API contract for the theme tokenization system.
 * All implementations MUST conform to these interfaces and function signatures.
 * 
 * @module contracts/theme-tokens
 * @version 1.0.0
 * @date 2025-10-29
 */

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

/**
 * Token category enumeration
 * Categories organize tokens by their semantic purpose
 */
export type TokenCategory = 
  | 'text'       // Text colors (primary, secondary, hint, disabled)
  | 'background' // Background colors (primary, secondary, surface)
  | 'border'     // Border colors (default, strong, subtle)
  | 'surface'    // Surface/elevation colors (cards, modals)
  | 'semantic'   // Semantic colors (success, warning, error, info)
  | 'opacity';   // Opacity variants (overlays, disabled states)

/**
 * Theme identifier enumeration
 * Currently only 'light' is implemented
 * 'dark' is infrastructure-ready but not populated
 */
export type ThemeId = 'light' | 'dark';

/**
 * Design token definition structure
 * Describes a single semantic color token
 */
export interface TokenDefinition {
  /** CSS color value (hex, rgb, rgba) */
  value: string;
  
  /** Human-readable description of token purpose */
  description: string;
  
  /** Token category for organization */
  category: TokenCategory;
  
  /** Optional CSS custom property name */
  cssVariable?: string;
}

/**
 * Complete theme token configuration
 * Maps theme IDs to their token sets
 */
export interface ThemeTokens {
  /** Light theme tokens (REQUIRED, implemented) */
  light: Record<string, TokenDefinition>;
  
  /** Dark theme tokens (OPTIONAL, infrastructure only) */
  dark?: Record<string, TokenDefinition>;
}

/**
 * Tailwind configuration theme extension
 * Structure required for Tailwind CSS integration
 */
export interface TailwindThemeExtension {
  /** Color token mappings for Tailwind utilities */
  colors: Record<string, string>;
  
  /** Extended theme properties (spacing, typography, etc.) */
  extend?: {
    // Future extensions if needed
  };
}

// ============================================================================
// PUBLIC API CONTRACT
// ============================================================================

/**
 * Get token value for current active theme
 * 
 * @param tokenName - Semantic token name (e.g., "text-primary", "bg-surface")
 * @returns CSS color value
 * @throws Error if token doesn't exist in active theme
 * 
 * @example
 * ```typescript
 * const primaryColor = getTokenValue('text-primary'); // "#000000"
 * const surfaceColor = getTokenValue('bg-surface');   // "#ffffff"
 * ```
 * 
 * @contractTest
 * - MUST return valid CSS color value
 * - MUST throw Error for non-existent token
 * - MUST return value from active theme only
 */
export function getTokenValue(tokenName: string): string;

/**
 * Get all tokens for a specific category
 * 
 * @param category - Token category to filter by
 * @returns Record of token names to their definitions
 * 
 * @example
 * ```typescript
 * const textTokens = getTokensByCategory('text');
 * // Returns: { 'text-primary': {...}, 'text-secondary': {...}, ... }
 * ```
 * 
 * @contractTest
 * - MUST return only tokens matching category
 * - MUST return empty object if no tokens in category
 * - MUST include all required properties in TokenDefinition
 */
export function getTokensByCategory(category: TokenCategory): Record<string, TokenDefinition>;

/**
 * Get Tailwind utility class name for a token
 * 
 * @param tokenName - Semantic token name
 * @returns Tailwind utility class (e.g., "text-text-primary", "bg-bg-surface")
 * @throws Error if token doesn't exist
 * 
 * @example
 * ```typescript
 * const className = getTailwindClass('text-primary'); // "text-text-primary"
 * // Usage: <div className={getTailwindClass('bg-surface')}>...</div>
 * ```
 * 
 * @contractTest
 * - MUST generate class following pattern: {css-property}-{token-name}
 * - MUST throw Error for non-existent token
 * - MUST return consistent class for same token
 */
export function getTailwindClass(tokenName: string): string;

/**
 * Validate if token exists in current active theme
 * 
 * @param tokenName - Token name to validate
 * @returns true if token exists, false otherwise
 * 
 * @example
 * ```typescript
 * if (isValidToken('text-primary')) {
 *   // Safe to use token
 * }
 * ```
 * 
 * @contractTest
 * - MUST return true for existing tokens
 * - MUST return false for non-existent tokens
 * - MUST return false for empty string
 */
export function isValidToken(tokenName: string): boolean;

/**
 * Get CSS custom property name for a token
 * 
 * @param tokenName - Semantic token name
 * @returns CSS custom property name (e.g., "--color-text-primary")
 * @throws Error if token doesn't exist
 * 
 * @example
 * ```typescript
 * const cssVar = getCSSVariable('text-primary'); // "--color-text-primary"
 * // Usage in CSS: color: var(--color-text-primary);
 * ```
 * 
 * @contractTest
 * - MUST generate variable following pattern: --color-{token-name}
 * - MUST throw Error for non-existent token
 * - MUST be usable in CSS custom properties
 */
export function getCSSVariable(tokenName: string): string;

/**
 * Get all token names for current active theme
 * 
 * @returns Array of all token names
 * 
 * @example
 * ```typescript
 * const allTokens = getAllTokenNames();
 * // Returns: ['text-primary', 'text-secondary', 'bg-surface', ...]
 * ```
 * 
 * @contractTest
 * - MUST return all tokens from active theme
 * - MUST return array with at least core required tokens
 * - MUST return unique token names only
 */
export function getAllTokenNames(): string[];

// ============================================================================
// TAILWIND INTEGRATION CONTRACT
// ============================================================================

/**
 * Generate Tailwind CSS theme extension from current tokens
 * This function is called at build time by tailwind.config.cjs
 * 
 * @returns Tailwind theme configuration object
 * 
 * @example
 * ```javascript
 * // In tailwind.config.cjs
 * const { generateTailwindTheme } = require('./src/shared/lib/token-utils');
 * 
 * module.exports = {
 *   theme: {
 *     extend: generateTailwindTheme()
 *   }
 * };
 * ```
 * 
 * @contractTest
 * - MUST return object with 'colors' property
 * - MUST include all tokens from active theme
 * - MUST generate valid Tailwind color configuration
 * - MUST be serializable to JSON (no functions)
 */
export function generateTailwindTheme(): TailwindThemeExtension;

/**
 * Inject CSS custom properties into document root
 * Used for runtime theme switching foundation
 * 
 * @param themeId - Theme to inject ('light' or 'dark')
 * 
 * @example
 * ```typescript
 * // Inject light theme variables
 * injectCSSVariables('light');
 * 
 * // Now usable in CSS:
 * // .my-component {
 * //   color: var(--color-text-primary);
 * // }
 * ```
 * 
 * @contractTest
 * - MUST inject all tokens as CSS custom properties
 * - MUST set properties on document.documentElement
 * - MUST override existing properties with same name
 * - MUST handle browser environments only (no SSR errors)
 */
export function injectCSSVariables(themeId: ThemeId): void;

/**
 * Remove all CSS custom properties from document root
 * Used for cleanup or theme switching
 * 
 * @example
 * ```typescript
 * removeCSSVariables(); // Cleans up all --color-* variables
 * ```
 * 
 * @contractTest
 * - MUST remove all --color-* custom properties
 * - MUST not affect other CSS variables
 * - MUST handle case where no variables exist
 */
export function removeCSSVariables(): void;

// ============================================================================
// THEME SWITCHING CONTRACT (Infrastructure Only)
// ============================================================================

/**
 * Get currently active theme ID
 * 
 * @returns Active theme identifier
 * 
 * @example
 * ```typescript
 * const activeTheme = getActiveTheme(); // 'light'
 * ```
 * 
 * @contractTest
 * - MUST return 'light' or 'dark'
 * - MUST match theme used by getTokenValue()
 */
export function getActiveTheme(): ThemeId;

/**
 * Switch active theme (infrastructure only, not fully implemented)
 * Prepares foundation for future dark theme support
 * 
 * @param themeId - Theme to activate
 * @throws Error if theme doesn't exist or is not fully implemented
 * 
 * @example
 * ```typescript
 * // Future usage:
 * switchTheme('dark'); // Will work once dark theme is implemented
 * ```
 * 
 * @contractTest
 * - MUST throw Error for 'dark' theme (not implemented)
 * - MUST succeed for 'light' theme
 * - MUST update getActiveTheme() return value
 * - MUST inject new CSS variables
 */
export function switchTheme(themeId: ThemeId): void;

// ============================================================================
// VALIDATION CONTRACT
// ============================================================================

/**
 * Validate token definition structure
 * Used internally to ensure token integrity
 * 
 * @param token - Token definition to validate
 * @returns true if valid, false otherwise
 * 
 * @contractTest
 * - MUST return true for valid TokenDefinition
 * - MUST return false if value is invalid CSS color
 * - MUST return false if category is invalid
 * - MUST return false if description is empty
 */
export function validateTokenDefinition(token: TokenDefinition): boolean;

/**
 * Validate token name follows naming convention
 * Pattern: {category}-{semantic-name}
 * Example: "text-primary", "bg-surface", "border-default"
 * 
 * @param tokenName - Token name to validate
 * @returns true if follows convention, false otherwise
 * 
 * @contractTest
 * - MUST return true for valid flat semantic names
 * - MUST return false for hierarchical names (e.g., "color.text.primary")
 * - MUST return false for prefixed names (e.g., "--text-primary")
 * - MUST return false for invalid characters (uppercase, spaces)
 */
export function validateTokenName(tokenName: string): boolean;

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type {
  TokenCategory,
  ThemeId,
  TokenDefinition,
  ThemeTokens,
  TailwindThemeExtension
};

// ============================================================================
// CONTRACT VALIDATION NOTES
// ============================================================================

/**
 * IMPLEMENTATION REQUIREMENTS:
 * 
 * 1. All functions MUST be implemented in frontend/src/shared/lib/token-utils.ts
 * 2. All contract tests MUST pass before implementation is considered complete
 * 3. Type signatures MUST match exactly (no additional optional parameters)
 * 4. Error messages MUST be descriptive and include token name
 * 5. Performance MUST be O(1) for getTokenValue() (use Map/Record lookup)
 * 6. Functions MUST be pure (no side effects except inject/remove CSS variables)
 * 7. TypeScript strict mode MUST pass with no errors
 * 
 * CONTRACT TESTING:
 * - File: frontend/tests/contract/theme-tokens.test.ts
 * - All @contractTest requirements MUST have corresponding test cases
 * - Tests MUST fail until implementation is complete (TDD approach)
 * - Coverage target: 100% of contract functions
 * 
 * BREAKING CHANGES:
 * - Any modification to function signatures is a BREAKING CHANGE
 * - Requires major version bump and migration guide
 * - Must be approved through constitution amendment process
 */

