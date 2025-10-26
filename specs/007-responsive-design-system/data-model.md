# Data Model: Design Token Structure

**Feature**: 007-responsive-design-system  
**Date**: 2025-10-19  
**Status**: Complete

## Overview

This document defines the structure of design tokens for the FCKFSH design system. Unlike traditional data models, design tokens are **configuration data** (not database entities) that define the visual language of the application.

**Note**: This is a frontend design system feature with **no database changes**. "Data model" here refers to the TypeScript type structure of design tokens.

---

## Token Categories

### 1. Spacing Tokens

**Purpose**: Consistent spacing scale for margins, padding, gaps

```typescript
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
```

**Validation Rules**:
- All spacing values MUST be multiples of 4px (base unit)
- All spacing keys MUST be semantic (not numeric like `spacing4`)
- Component styles MUST NOT use hardcoded spacing (must use tokens)

**Usage Examples**:
- Button padding: `spacing.sm` (8px)
- Card padding: `spacing.md` (16px)
- Section gaps: `spacing.lg` (24px)
- Container margins: `spacing.xl` (32px)

---

### 2. Typography Tokens

**Purpose**: Consistent font sizes, weights, and line heights

```typescript
export const typography = {
  fontSize: {
    xs: '12px',   // 0.75rem - Labels, captions
    sm: '14px',   // 0.875rem - Body text small
    base: '16px', // 1rem - Body text default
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
```

**Validation Rules**:
- Font sizes MUST follow modular scale (1.25x ratio)
- Body text MUST use 16px base for accessibility
- Line heights MUST be unitless (not pixels)
- Font weights MUST use numeric values (400, 500, 600, 700)

**Usage Examples**:
- Button text: `fontSize.sm` (14px) + `fontWeight.semibold` (600)
- Body paragraph: `fontSize.base` (16px) + `lineHeight.normal` (1.5)
- Page title: `fontSize.3xl` (32px) + `fontWeight.bold` (700) + `lineHeight.tight` (1.2)

---

### 3. Color Tokens (Two-Layer System)

**Purpose**: Telegram theme integration + FCKFSH brand colors

#### Layer 1: Telegram Theme Colors (Dynamic)

```typescript
export const telegramColors = {
  background: 'var(--tg-theme-bg-color, #ffffff)',
  surface: 'var(--tg-theme-secondary-bg-color, #f5f5f5)',
  text: 'var(--tg-theme-text-color, #000000)',
  hint: 'var(--tg-theme-hint-color, #999999)',
  link: 'var(--tg-theme-link-color, #007aff)',
  button: 'var(--tg-theme-button-color, #007aff)',
  buttonText: 'var(--tg-theme-button-text-color, #ffffff)',
} as const;
```

**Note**: These values change based on user's Telegram theme preference

#### Layer 2: FCKFSH Brand Colors (Static)

```typescript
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

// Neutral colors (brand-defined, work on any Telegram theme)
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
```

**Validation Rules**:
- Telegram colors MUST use CSS custom properties with fallbacks
- Brand colors MUST maintain WCAG AA contrast (4.5:1) on both light/dark Telegram backgrounds
- Semantic colors MUST be distinct (success ≠ info)
- Color names MUST be semantic, not descriptive (use `error`, not `red`)

**Usage Guidelines**:
- **Surfaces**: Use `telegramColors.background` or `telegramColors.surface`
- **Text**: Use `telegramColors.text` or `telegramColors.hint`
- **Interactive Elements**: Use `brandColors.primary`, `brandColors.secondary`
- **Cards**: Background `telegramColors.surface`, border `brandColors.primary`
- **Buttons**: Background `brandColors.primary`, text `white`

---

### 4. Shadow Tokens (Elevation Levels)

**Purpose**: Consistent depth and elevation for cards, modals, tooltips

```typescript
export const shadows = {
  none: 'none',
  small: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',  // Subtle elevation
  medium: '0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)', // Standard cards
  large: '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)', // Modals, popovers
  xl: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',  // Dropdowns, drawers
} as const;

export type ShadowToken = keyof typeof shadows;
```

**Validation Rules**:
- Shadows MUST use RGBA with alpha <0.15 (subtle, not harsh)
- Each level MUST have two shadow layers (depth + blur)
- Dark theme shadows SHOULD use lighter values (0.05 max alpha)

**Usage Examples**:
- Flat cards: `shadows.none`
- Standard cards: `shadows.medium`
- Elevated cards: `shadows.large`
- Modals: `shadows.xl`

---

### 5. Border Radius Tokens

**Purpose**: Consistent corner rounding for cards, buttons, inputs

```typescript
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
```

**Validation Rules**:
- Border radius values MUST be multiples of 4px
- Full radius MUST use 9999px (not percentage)
- Interactive elements SHOULD use consistent radius (buttons `md`, cards `lg`)

**Usage Examples**:
- Buttons: `borderRadius.md` (8px)
- Cards: `borderRadius.lg` (12px)
- Avatars: `borderRadius.full` (circular)
- Input fields: `borderRadius.md` (8px)

---

### 6. Motion Tokens (Animation Durations + Spring Physics)

**Purpose**: Consistent animation timing and iOS-like spring physics

```typescript
export const motion = {
  // Durations
  instant: 100,   // ms - Immediate feedback (hover states)
  fast: 200,      // ms - Quick transitions (tooltips)
  normal: 300,    // ms - Standard transitions (modals)
  slow: 500,      // ms - Deliberate transitions (page changes)
  
  // Framer Motion spring configurations
  spring: {
    type: 'spring',
    stiffness: 300,   // Standard spring
    damping: 30,
  },
  springGentle: {
    type: 'spring',
    stiffness: 200,   // Gentle spring (large elements)
    damping: 25,
  },
  springBouncy: {
    type: 'spring',
    stiffness: 400,   // Bouncy spring (playful interactions)
    damping: 20,
  },
  
  // Easing functions (for CSS transitions)
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

export type MotionDuration = keyof Omit<typeof motion, 'spring' | 'springGentle' | 'springBouncy' | 'easeIn' | 'easeOut' | 'easeInOut'>;
```

**Validation Rules**:
- Animation durations MUST be multiples of 100ms
- Spring stiffness SHOULD be 200-400 (natural feel)
- Spring damping SHOULD be 20-30 (prevents overshoot)
- Transitions MUST respect `prefers-reduced-motion` media query

**Usage Examples**:
- Button hover: `motion.instant` (100ms)
- Modal open: `motion.normal` (300ms) + `motion.spring`
- Page transition: `motion.slow` (500ms) + `motion.springGentle`
- Tooltip: `motion.fast` (200ms)

---

### 7. Breakpoint Tokens (Responsive System)

**Purpose**: Consistent responsive breakpoints with orientation support

```typescript
export const breakpoints = {
  sm: '320px',   // Small mobile (iPhone SE)
  md: '768px',   // Tablet
  lg: '1024px',  // Desktop
  xl: '1440px',  // Large desktop
  '2xl': '1600px', // Wide desktop
} as const;

export const containerMaxWidth = {
  sm: '100%',    // Mobile: Full width
  md: '768px',   // Tablet: Constrained
  lg: '1280px',  // Desktop: Max 1280px for <1600px screens
  xl: '1440px',  // Wide desktop: Max 1440px for ≥1600px screens
} as const;

export type BreakpointToken = keyof typeof breakpoints;
```

**Validation Rules**:
- Breakpoints MUST be mobile-first (min-width queries)
- Container max-widths MUST be responsive (change based on screen size)
- Orientation variants MUST be combined with breakpoints (`md:portrait:`, `md:landscape:`)

**Usage Examples**:
- Mobile: `sm:` prefix (320px+)
- Tablet: `md:` prefix (768px+)
- Desktop: `lg:` prefix (1024px+)
- Orientation: `md:portrait:` or `md:landscape:`

---

### 8. Grid Configuration Tokens

**Purpose**: Responsive grid with orientation-aware columns

```typescript
export const grid = {
  columns: {
    mobile: 1,               // <768px
    tabletPortrait: 2,       // 768-1024px portrait
    tabletLandscape: 3,      // 768-1024px landscape
    desktop: 4,              // >1024px
  },
  gutters: {
    mobile: '16px',    // Tight gutters on mobile
    tablet: '24px',    // Comfortable gutters on tablet
    desktop: '32px',   // Generous gutters on desktop
  },
  gridSystemColumns: {
    mobile: 4,         // 4-column grid framework (mobile)
    tablet: 8,         // 8-column grid framework (tablet)
    desktop: 12,       // 12-column grid framework (desktop)
  },
} as const;
```

**Validation Rules**:
- Content grid columns MUST adapt based on screen size AND orientation
- Grid gutters MUST scale with screen size
- Grid system columns (layout framework) separate from content columns

**Usage Examples**:
- Shop items grid: 1 col mobile, 2 cols tablet portrait, 3 cols tablet landscape, 4 cols desktop
- News feed grid: Same as above
- Form layout: 1 col mobile, 2 cols tablet+

---

## Token Relationships

### Spacing + Typography = Vertical Rhythm

```typescript
// Example: Card spacing scales with typography
<Card padding="md" gap="sm">
  <Heading size="xl" marginBottom="sm" />
  <Text size="base" lineHeight="normal" />
</Card>
```

### Colors + Shadows = Depth Perception

```typescript
// Example: Elevated card with brand accent
<Card 
  background={telegramColors.surface}
  borderColor={brandColors.primary}
  shadow="large"
/>
```

### Motion + Breakpoints = Responsive Animations

```typescript
// Example: Faster animations on mobile (performance)
<motion.div
  animate={{ opacity: 1 }}
  transition={{ 
    duration: window.innerWidth < 768 
      ? motion.fast / 1000 
      : motion.normal / 1000 
  }}
/>
```

---

## Token Validation

### Automated Checks

```typescript
// Example: ESLint rule to prevent hardcoded values
// ❌ Bad
<div style={{ padding: '16px' }}>

// ✅ Good
<div className="p-md"> {/* Uses spacing.md token */}
```

### Manual Checks (Quickstart Scenarios)

1. **Spacing Audit**: No spacing values outside token scale (scan codebase)
2. **Color Audit**: No hardcoded hex colors in component files (scan codebase)
3. **Typography Audit**: All text uses typography tokens (manual review)
4. **Shadow Audit**: All elevated elements use shadow tokens (manual review)

---

## Token Evolution

### Versioning Strategy

- **Major**: Remove or rename tokens (breaking change)
- **Minor**: Add new tokens (backward compatible)
- **Patch**: Update token values (visual change, no API change)

### Example Changelog

```markdown
## v1.0.0 - 2025-10-19
### Added
- Initial design token system
- Two-layer color system (Telegram + FCKFSH)
- Responsive breakpoints with orientation
- iOS-like spring physics motion tokens

## v1.1.0 (Future)
### Added
- Dark theme color variants for brand colors
- Additional spacing token: `spacing.4xl` (96px)
- New shadow token: `shadows.inner` (inset shadows)
```

---

## Summary

**Total Token Count**: 
- Spacing: 7 tokens
- Typography: 8 font sizes, 4 weights, 4 line heights, 2 families
- Colors: 7 Telegram + 7 brand categories (primary/secondary/accent/semantic/neutral)
- Shadows: 5 levels
- Border Radius: 7 values
- Motion: 4 durations + 3 spring configs + 3 easing functions
- Breakpoints: 5 breakpoints + 4 container max-widths
- Grid: 4 column configs + 3 gutter sizes

**Type Safety**: All tokens exported as TypeScript constants with `as const` for literal type inference

**Validation**: Automated scans + manual quickstart scenarios ensure 100% token compliance

---

*Data model completed: 2025-10-19*  
*All token structures align with Constitution v1.4.0 Principle X (User Experience Excellence)*

