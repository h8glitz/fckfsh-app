/**
 * Design Tokens: FCKFSH Design System
 * 
 * This file defines all design tokens for consistent spacing, typography,
 * colors, shadows, borders, motion, breakpoints, and grid layouts.
 * 
 * @module design-tokens
 * @version 1.0.0
 * @see specs/007-responsive-design-system/data-model.md
 */

// ============================================================================
// SPACING TOKENS (T001)
// ============================================================================

/**
 * Spacing scale based on 4px base unit
 * All spacing values are multiples of 4px for visual consistency
 * 
 * Usage:
 * - Button padding: spacing.sm (8px)
 * - Card padding: spacing.md (16px)
 * - Section gaps: spacing.lg (24px)
 * - Container margins: spacing.xl (32px)
 */
export const spacing = {
  none: '0',
  xs: '4px',    // 0.25rem - Minimal spacing (icon padding)
  sm: '8px',    // 0.5rem - Tight spacing (button padding)
  md: '16px',   // 1rem - Standard spacing (card padding)
  lg: '24px',   // 1.5rem - Comfortable spacing (section gaps)
  xl: '32px',   // 2rem - Generous spacing (page margins)
  '2xl': '48px', // 3rem - Large spacing (hero sections)
  '3xl': '64px', // 4rem - Extra large spacing (major sections)
} as const;

export type SpacingToken = keyof typeof spacing;

// ============================================================================
// TYPOGRAPHY TOKENS (T002)
// ============================================================================

/**
 * Typography scale following modular scale (1.25x ratio)
 * Base font size: 16px for accessibility compliance
 * 
 * Usage:
 * - Button text: fontSize.sm (14px) + fontWeight.semibold
 * - Body paragraph: fontSize.base (16px) + lineHeight.normal
 * - Page title: fontSize['3xl'] (32px) + fontWeight.bold
 */
export const typography = {
  fontSize: {
    xs: '12px',   // 0.75rem - Labels, captions
    sm: '14px',   // 0.875rem - Body text small
    base: '16px', // 1rem - Body text default (accessibility baseline)
    lg: '18px',   // 1.125rem - Body text large
    xl: '20px',   // 1.25rem - Subheadings
    '2xl': '24px', // 1.5rem - Headings
    '3xl': '32px', // 2rem - Page titles
    '4xl': '40px', // 2.5rem - Hero titles
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeight: {
    tight: '1.2',    // Headings
    snug: '1.375',   // Subheadings
    normal: '1.5',   // Body text
    relaxed: '1.625', // Long-form content
  },
  fontFamily: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: '"SF Mono", Consolas, "Liberation Mono", monospace',
  },
} as const;

export type FontSizeToken = keyof typeof typography.fontSize;
export type FontWeightToken = keyof typeof typography.fontWeight;
export type LineHeightToken = keyof typeof typography.lineHeight;

// ============================================================================
// COLOR TOKENS (T003) - Two-Layer System
// ============================================================================

/**
 * Two-layer color system:
 * Layer 1: Telegram theme colors (dynamic, user-controlled)
 * Layer 2: FCKFSH brand colors (static, brand-controlled)
 * 
 * Design Guidelines:
 * - Surfaces: Use Telegram colors (backgrounds, cards)
 * - Interactions: Use FCKFSH brand colors (buttons, links, badges)
 * - Text: Use Telegram text colors
 * - Borders: Can use either (context-dependent)
 */

/**
 * REMOVED: Telegram Theme Colors
 * We now use custom light/dark themes only (not Telegram theme)
 * See: specs/009-fix-theme-tokenization
 */
// export const telegramColors = {
//   background: 'var(--tg-theme-bg-color, #ffffff)',
//   surface: 'var(--tg-theme-secondary-bg-color, #f5f5f5)',
//   text: 'var(--tg-theme-text-color, #000000)',
//   hint: 'var(--tg-theme-hint-color, #999999)',
//   link: 'var(--tg-theme-link-color, #007aff)',
//   button: 'var(--tg-theme-button-color, #007aff)',
//   buttonText: 'var(--tg-theme-button-text-color, #ffffff)',
// } as const;

/**
 * Layer 2: FCKFSH Brand Colors
 * Static colors that remain consistent across themes
 * All colors tested for WCAG AA contrast on Telegram backgrounds
 */
export const brandColors = {
  primary: {
    DEFAULT: '#FF3366',  // Main brand pink
    light: '#FF5B85',
    dark: '#E60039',
  },
  secondary: {
    DEFAULT: '#6C5CE7',  // Brand purple
    light: '#8B7FEE',
    dark: '#5443D1',
  },
  accent: {
    DEFAULT: '#00D9FF',  // Brand cyan
    light: '#33E1FF',
    dark: '#00B8D9',
  },
  // Semantic colors
  success: {
    DEFAULT: '#00C48C',
    light: '#00E6A5',
    dark: '#00A376',
  },
  warning: {
    DEFAULT: '#FFA726',
    light: '#FFB951',
    dark: '#F57C00',
  },
  error: {
    DEFAULT: '#FF5252',
    light: '#FF6B6B',
    dark: '#E63946',
  },
  info: {
    DEFAULT: '#42A5F5',
    light: '#64B5F6',
    dark: '#1976D2',
  },
} as const;

/**
 * Neutral colors (brand-defined, work on any Telegram theme)
 * Used for borders, dividers, disabled states
 */
export const neutralColors = {
  50: '#FAFAFA',
  100: '#F5F5F5',
  200: '#EEEEEE',
  300: '#E0E0E0',
  400: '#BDBDBD',
  500: '#9E9E9E',
  600: '#757575',
  700: '#616161',
  800: '#424242',
  900: '#212121',
} as const;

/**
 * Rarity color system for shop items
 * Used for gradient backgrounds indicating item rarity
 */
export const rarityColors = {
  common: {
    from: '#9CA3AF', // gray-400
    to: '#4B5563',   // gray-600
  },
  rare: {
    from: '#60A5FA', // blue-400
    to: '#2563EB',   // blue-600
  },
  epic: {
    from: '#A78BFA', // purple-500
    to: '#3730A3',   // indigo-800
  },
  mythic: {
    from: '#EF4444', // red-500
    to: '#B91C1C',   // red-700
  },
} as const;

/**
 * Brand stats color system
 * Used for brand reputation, profitability, and innovation indicators
 */
export const brandStatsColors = {
  reputation: '#81954C',    // Green - Brand reputation indicator
  profitability: '#AA95CC', // Purple - Profitability indicator
  innovation: '#D2B66E',    // Gold - Innovation indicator
} as const;

// ============================================================================
// SHADOW TOKENS (T004) - Elevation Levels
// ============================================================================

/**
 * Shadow elevation system for depth perception
 * Each level has two shadow layers (depth + blur)
 * Alpha values <0.15 for subtle, not harsh shadows
 * 
 * Usage:
 * - Flat cards: shadows.none
 * - Standard cards: shadows.medium
 * - Elevated cards: shadows.large
 * - Modals: shadows.xl
 */
export const shadows = {
  none: 'none',
  small: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',  // Subtle elevation
  medium: '0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)', // Standard cards
  large: '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)', // Modals, popovers
  xl: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',  // Dropdowns, drawers
} as const;

export type ShadowToken = keyof typeof shadows;

// ============================================================================
// BORDER RADIUS TOKENS (T005)
// ============================================================================

/**
 * Border radius scale for consistent corner rounding
 * All values multiples of 4px (except full)
 * 
 * Usage:
 * - Buttons: borderRadius.md (8px)
 * - Cards: borderRadius.lg (12px)
 * - Avatars: borderRadius.full (circular)
 * - Input fields: borderRadius.md (8px)
 */
export const borderRadius = {
  none: '0',
  sm: '4px',    // Subtle rounding (tags, badges)
  md: '8px',    // Standard rounding (buttons, inputs)
  lg: '12px',   // Comfortable rounding (cards)
  xl: '16px',   // Generous rounding (large cards)
  '2xl': '24px', // Extra rounding (hero sections)
  full: '9999px', // Circular (avatars, pills)
} as const;

export type BorderRadiusToken = keyof typeof borderRadius;

// ============================================================================
// MOTION TOKENS (T006) - Durations + Spring Physics
// ============================================================================

/**
 * Animation durations and iOS-like spring physics
 * All durations are multiples of 100ms
 * 
 * Spring configurations tuned for natural iOS-like feel:
 * - spring: Standard (stiffness 300, damping 30)
 * - springGentle: Gentle (stiffness 200, damping 25) for large elements
 * - springBouncy: Bouncy (stiffness 400, damping 20) for playful interactions
 * 
 * Usage:
 * - Button hover: motion.instant (100ms)
 * - Modal open: motion.normal (300ms) + motion.spring
 * - Page transition: motion.slow (500ms) + motion.springGentle
 */
export const motion = {
  // Durations (in milliseconds)
  instant: 100,   // Immediate feedback (hover states)
  fast: 200,      // Quick transitions (tooltips)
  normal: 300,    // Standard transitions (modals)
  slow: 500,      // Deliberate transitions (page changes)
  
  // Framer Motion spring configurations
  spring: {
    type: 'spring' as const,
    stiffness: 300,   // Standard spring
    damping: 30,
  },
  springGentle: {
    type: 'spring' as const,
    stiffness: 200,   // Gentle spring (large elements)
    damping: 25,
  },
  springBouncy: {
    type: 'spring' as const,
    stiffness: 400,   // Bouncy spring (playful interactions)
    damping: 20,
  },
  
  // Easing functions (for CSS transitions)
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

export type MotionDuration = 'instant' | 'fast' | 'normal' | 'slow';

// ============================================================================
// BREAKPOINT TOKENS (T007) - Responsive System
// ============================================================================

/**
 * Responsive breakpoints with mobile-first approach
 * All breakpoints use min-width queries (progressive enhancement)
 * 
 * Container max-widths:
 * - Mobile: 100% (no constraint)
 * - Tablet: 768px (constrained)
 * - Desktop <1600px: Max 1280px
 * - Desktop ≥1600px: Max 1440px
 * 
 * Usage:
 * - Mobile: sm: prefix (320px+)
 * - Tablet: md: prefix (768px+)
 * - Desktop: lg: prefix (1024px+)
 * - Orientation: md:portrait: or md:landscape:
 */
export const breakpoints = {
  sm: '320px',   // Small mobile (iPhone SE)
  md: '768px',   // Tablet
  lg: '1024px',  // Desktop
  xl: '1440px',  // Large desktop
  '2xl': '1600px', // Wide desktop
} as const;

/**
 * Container max-widths for responsive layouts
 * Ensures content doesn't stretch too wide on large screens
 */
export const containerMaxWidth = {
  sm: '100%',    // Mobile: Full width
  md: '768px',   // Tablet: Constrained
  lg: '1280px',  // Desktop: Max 1280px for <1600px screens
  xl: '1440px',  // Wide desktop: Max 1440px for ≥1600px screens
} as const;

export type BreakpointToken = keyof typeof breakpoints;

// ============================================================================
// GRID CONFIGURATION TOKENS (T008)
// ============================================================================

/**
 * Responsive grid system with orientation-aware columns
 * 
 * Content Grid Columns (for shop items, news cards, etc.):
 * - Mobile (<768px): 1 column
 * - Tablet Portrait (768-1024px portrait): 2 columns
 * - Tablet Landscape (768-1024px landscape): 3 columns
 * - Desktop (>1024px): 4 columns
 * 
 * Grid System Columns (layout framework for complex layouts):
 * - Mobile: 4-column grid system
 * - Tablet: 8-column grid system
 * - Desktop: 12-column grid system
 */
export const grid = {
  // Content grid columns (context-specific)
  columns: {
    mobile: 1,               // <768px
    tabletPortrait: 2,       // 768-1024px portrait
    tabletLandscape: 3,      // 768-1024px landscape
    desktop: 4,              // >1024px
  },
  // Grid gutters (spacing between grid items)
  gutters: {
    mobile: '16px',    // Tight gutters on mobile
    tablet: '24px',    // Comfortable gutters on tablet
    desktop: '32px',   // Generous gutters on desktop
  },
  // Grid system columns (layout framework)
  gridSystemColumns: {
    mobile: 4,         // 4-column grid framework (mobile)
    tablet: 8,         // 8-column grid framework (tablet)
    desktop: 12,       // 12-column grid framework (desktop)
  },
} as const;

// ============================================================================
// EXPORTS
// ============================================================================

/**
 * All design tokens exported as a single object
 * Useful for programmatic access or documentation generation
 */
export const designTokens = {
  spacing,
  typography,
  // telegramColors, // REMOVED: Using custom light/dark themes only
  brandColors,
  neutralColors,
  rarityColors,
  brandStatsColors,
  shadows,
  borderRadius,
  motion,
  breakpoints,
  containerMaxWidth,
  grid,
} as const;

/**
 * Default export for convenience
 */
export default designTokens;

/**
 * Alias for backward compatibility
 */
export const tokens = {
  spacing,
  fontSize: typography.fontSize,
  fontWeight: typography.fontWeight,
  lineHeight: typography.lineHeight,
  fontFamily: typography.fontFamily,
  colors: {
    primary: {
      main: brandColors.primary.DEFAULT,
      light: brandColors.primary.light,
      dark: brandColors.primary.dark,
    },
    secondary: {
      main: brandColors.secondary.DEFAULT,
      light: brandColors.secondary.light,
      dark: brandColors.secondary.dark,
    },
    background: {
      primary: '#FFFFFF',
      secondary: '#F5F5F5',
      accent: '#F0F4FF',
    },
    text: {
      primary: neutralColors[900],
      secondary: neutralColors[600],
    },
    border: {
      primary: neutralColors[300],
    },
    error: {
      main: brandColors.error.DEFAULT,
      light: brandColors.error.light,
      dark: brandColors.error.dark,
    },
    success: {
      main: brandColors.success.DEFAULT,
      light: brandColors.success.light,
      dark: brandColors.success.dark,
    },
  },
  shadows,
  borderRadius,
  motion,
  breakpoints,
};

