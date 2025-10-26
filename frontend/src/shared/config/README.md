# Design System Documentation

**Version**: 1.1.0  
**Last Updated**: 2025-10-26  
**Specification**: [specs/007-responsive-design-system/](../../../../specs/007-responsive-design-system/)

## Overview

This design system provides a comprehensive set of design tokens for consistent spacing, typography, colors, shadows, borders, motion, breakpoints, and grid layouts across the FCKFSH Telegram Web App.

### Key Features

- ✅ **Type-Safe Tokens**: TypeScript constants with `as const` for literal type inference
- ✅ **Tailwind Integration**: All tokens accessible as Tailwind CSS classes
- ✅ **Two-Layer Color System**: Telegram theme colors + FCKFSH brand colors
- ✅ **Responsive Breakpoints**: Mobile-first with orientation support
- ✅ **iOS-like Animations**: Framer Motion spring physics configurations
- ✅ **Accessibility**: WCAG 2.1 AA compliant colors and spacing

---

## Table of Contents

1. [Spacing Tokens](#spacing-tokens)
2. [Typography Tokens](#typography-tokens)
3. [Color Tokens](#color-tokens)
4. [Shadow Tokens](#shadow-tokens)
5. [Border Radius Tokens](#border-radius-tokens)
6. [Motion Tokens](#motion-tokens)
7. [Breakpoint Tokens](#breakpoint-tokens)
8. [Grid Configuration](#grid-configuration)
9. [Usage Examples](#usage-examples)
10. [Migration Guide](#migration-guide)

---

## Spacing Tokens

**File**: `design-tokens.ts` → `spacing`  
**Tailwind Classes**: `p-{token}`, `m-{token}`, `gap-{token}`

### Scale (4px base unit)

| Token | Value | Tailwind Example | Use Case |
|-------|-------|-----------------|----------|
| `xs` | 4px | `p-xs` | Icon padding, minimal spacing |
| `sm` | 8px | `p-sm` | Button padding, tight spacing |
| `md` | 16px | `p-md` | Card padding, standard spacing |
| `lg` | 24px | `p-lg` | Section gaps, comfortable spacing |
| `xl` | 32px | `p-xl` | Container margins, generous spacing |
| `2xl` | 48px | `p-2xl` | Hero sections, large spacing |
| `3xl` | 64px | `p-3xl` | Major sections, extra large spacing |

### Usage Examples

```tsx
// TypeScript (programmatic)
import { spacing } from '@/shared/config/design-tokens';

<div style={{ padding: spacing.md }}>...</div>

// Tailwind CSS (recommended)
<div className="p-md gap-sm">...</div>

// Multiple spacing
<div className="px-md py-lg">...</div>
```

### Validation Rules

- ✅ All spacing values MUST be multiples of 4px
- ✅ Use semantic tokens (not arbitrary values like `p-[16px]`)
- ❌ DO NOT use hardcoded spacing values in components

---

## Typography Tokens

**File**: `design-tokens.ts` → `typography`  
**Tailwind Classes**: `text-{size}`, `font-{weight}`, `leading-{height}`

### Font Sizes (Modular Scale 1.25x)

| Token | Value | Line Height | Use Case |
|-------|-------|-------------|----------|
| `xs` | 12px | `tight` (1.2) | Labels, captions |
| `sm` | 14px | `snug` (1.375) | Body text small, button text |
| `base` | 16px | `normal` (1.5) | Body text default (accessibility baseline) |
| `lg` | 18px | `normal` (1.5) | Body text large, emphasized text |
| `xl` | 20px | `snug` (1.375) | Subheadings |
| `2xl` | 24px | `tight` (1.2) | Section headings |
| `3xl` | 32px | `tight` (1.2) | Page titles |
| `4xl` | 40px | `tight` (1.2) | Hero titles |

### Font Weights

| Token | Value | Use Case |
|-------|-------|----------|
| `normal` | 400 | Body text |
| `medium` | 500 | Emphasized text |
| `semibold` | 600 | Subheadings, button text |
| `bold` | 700 | Headings, important text |

### Usage Examples

```tsx
// Tailwind CSS (recommended)
<h1 className="text-3xl font-bold leading-tight">Page Title</h1>
<p className="text-base leading-normal">Body paragraph</p>
<button className="text-sm font-semibold">Button Text</button>

// TypeScript
import { typography } from '@/shared/config/design-tokens';

<p style={{
  fontSize: typography.fontSize.base,
  fontWeight: typography.fontWeight.normal,
  lineHeight: typography.lineHeight.normal
}}>...</p>
```

### Validation Rules

- ✅ Base font size MUST be 16px for accessibility
- ✅ Line heights MUST be unitless (not pixels)
- ❌ DO NOT use hardcoded font sizes in components

---

## Color Tokens

**File**: `design-tokens.ts` → `telegramColors`, `brandColors`, `neutralColors`  
**Tailwind Classes**: `text-{color}`, `bg-{color}`, `border-{color}`

### Two-Layer Color System

The design system uses a **hybrid color approach**:

1. **Telegram Theme Colors** (Layer 1): Backgrounds, surfaces, text
2. **FCKFSH Brand Colors** (Layer 2): Buttons, links, badges, interactive elements

### Layer 1: Telegram Theme Colors

These colors adapt to the user's Telegram theme preference (light/dark).

| Token | CSS Variable | Fallback | Use Case |
|-------|-------------|----------|----------|
| `background` | `--tg-theme-bg-color` | `#ffffff` | Page background |
| `surface` | `--tg-theme-secondary-bg-color` | `#f5f5f5` | Card backgrounds |
| `text` | `--tg-theme-text-color` | `#000000` | Body text |
| `hint` | `--tg-theme-hint-color` | `#999999` | Secondary text |
| `link` | `--tg-theme-link-color` | `#007aff` | Telegram links (NOT used for brand links) |

```tsx
// Tailwind usage
<div className="bg-telegram-background text-telegram-text">
  <div className="bg-telegram-surface">Card content</div>
</div>
```

### Layer 2: FCKFSH Brand Colors

These colors remain **constant** across all Telegram themes to maintain brand identity.

| Color | Default | Light Variant | Dark Variant | Use Case |
|-------|---------|--------------|--------------|----------|
| **Primary** | `#FF3366` (Pink) | `#FF5B85` | `#E60039` | Primary buttons, links, badges |
| **Secondary** | `#6C5CE7` (Purple) | `#8B7FEE` | `#5443D1` | Secondary actions |
| **Accent** | `#00D9FF` (Cyan) | `#33E1FF` | `#00B8D9` | Highlights, accents |
| **Success** | `#00C48C` | `#00E6A5` | `#00A376` | Success states |
| **Warning** | `#FFA726` | `#FFB951` | `#F57C00` | Warnings |
| **Error** | `#FF5252` | `#FF6B6B` | `#E63946` | Errors |
| **Info** | `#42A5F5` | `#64B5F6` | `#1976D2` | Information |

```tsx
// Tailwind usage
<button className="bg-brand-primary text-white">Primary Button</button>
<a className="text-brand-primary">Brand Link</a>
<span className="bg-brand-success text-white">Success</span>
```

### Neutral Colors

Grayscale colors for borders, dividers, disabled states.

```tsx
<div className="border border-neutral-300">...</div>
<hr className="border-neutral-200" />
```

### Usage Guidelines

| Element Type | Color Layer | Example |
|-------------|-------------|---------|
| **Page Background** | Telegram | `bg-telegram-background` |
| **Card Surface** | Telegram | `bg-telegram-surface` |
| **Body Text** | Telegram | `text-telegram-text` |
| **Secondary Text** | Telegram | `text-telegram-hint` |
| **Primary Button** | Brand | `bg-brand-primary` |
| **Links** | Brand | `text-brand-primary` |
| **Badges** | Brand | `bg-brand-accent` |
| **Borders** | Mixed | Telegram surface or brand primary |

### Validation Rules

- ✅ Backgrounds/surfaces MUST use Telegram theme colors
- ✅ Interactive elements (buttons, links) MUST use brand colors
- ✅ All brand colors tested for WCAG AA contrast (4.5:1 minimum)
- ❌ DO NOT use hardcoded hex colors in components

---

## Shadow Tokens

**File**: `design-tokens.ts` → `shadows`  
**Tailwind Classes**: `shadow-{level}`

### Elevation Levels

| Token | Use Case | Tailwind Class |
|-------|----------|---------------|
| `none` | Flat elements | `shadow-none` |
| `small` | Subtle elevation | `shadow-small` |
| `medium` | Standard cards | `shadow-medium` |
| `large` | Modals, popovers | `shadow-large` |
| `xl` | Dropdowns, drawers | `shadow-xl` |

```tsx
<div className="shadow-medium">Standard Card</div>
<div className="shadow-large">Modal</div>
```

### Validation Rules

- ✅ Shadows use RGBA with alpha <0.15 (subtle)
- ✅ Each level has two shadow layers (depth + blur)
- ❌ DO NOT create custom shadow values

---

## Border Radius Tokens

**File**: `design-tokens.ts` → `borderRadius`  
**Tailwind Classes**: `rounded-{size}`

### Scale (4px multiples)

| Token | Value | Use Case | Tailwind Class |
|-------|-------|----------|---------------|
| `none` | 0 | Sharp corners | `rounded-none` |
| `sm` | 4px | Tags, badges | `rounded-sm` |
| `md` | 8px | Buttons, inputs | `rounded-md` |
| `lg` | 12px | Cards | `rounded-lg` |
| `xl` | 16px | Large cards | `rounded-xl` |
| `2xl` | 24px | Hero sections | `rounded-2xl` |
| `full` | 9999px | Avatars, pills | `rounded-full` |

```tsx
<button className="rounded-md">Button</button>
<div className="rounded-lg">Card</div>
<img className="rounded-full" />
```

---

## Motion Tokens

**File**: `design-tokens.ts` → `motion`  
**Durations**: `instant`, `fast`, `normal`, `slow`  
**Springs**: `spring`, `springGentle`, `springBouncy`

### Animation Durations

| Token | Value | Use Case |
|-------|-------|----------|
| `instant` | 100ms | Hover states, immediate feedback |
| `fast` | 200ms | Tooltips, quick transitions |
| `normal` | 300ms | Modals, standard transitions |
| `slow` | 500ms | Page transitions, deliberate animations |

### Framer Motion Spring Configurations

| Config | Stiffness | Damping | Use Case |
|--------|-----------|---------|----------|
| `spring` | 300 | 30 | Standard spring (most animations) |
| `springGentle` | 200 | 25 | Gentle spring (large elements, page transitions) |
| `springBouncy` | 400 | 20 | Bouncy spring (playful interactions) |

### Usage Examples

```tsx
// Framer Motion
import { motion } from 'framer-motion';
import { motion as motionTokens } from '@/shared/config/design-tokens';

<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={motionTokens.spring}
>
  Content
</motion.div>

// CSS transitions
<div className="transition-opacity duration-300 ease-in-out">...</div>
```

### Animation Helpers

**File**: `shared/lib/animations.ts`  
**Comprehensive animation utilities with iOS-like spring physics**

The design system includes a complete animation helper library with spring presets, duration-based transitions, common variants, and accessibility support.

#### Spring Presets

```tsx
import { 
  springStandard, 
  springGentle, 
  springBouncy 
} from '@/shared/lib/animations';
import { motion } from 'framer-motion';

// Standard spring - Most animations
<motion.div transition={springStandard}>...</motion.div>

// Gentle spring - Large elements, page transitions
<motion.div transition={springGentle}>...</motion.div>

// Bouncy spring - Playful interactions
<motion.div transition={springBouncy}>...</motion.div>
```

#### Common Animation Variants

```tsx
import { 
  fadeVariants, 
  slideUpVariants, 
  scaleVariants 
} from '@/shared/lib/animations';

// Fade in/out
<motion.div 
  variants={fadeVariants} 
  initial="hidden" 
  animate="visible"
>

// Slide up (modal entrance)
<motion.div 
  variants={slideUpVariants} 
  initial="hidden" 
  animate="visible"
  transition={springStandard}
>

// Scale (modal/image zoom)
<motion.div 
  variants={scaleVariants} 
  initial="hidden" 
  animate="visible"
>
```

#### Hover/Tap Animations

```tsx
import { 
  hoverScale, 
  tapScale, 
  transitionInstant 
} from '@/shared/lib/animations';

// Button with hover/tap feedback
<motion.button
  whileHover={hoverScale}     // 1.02x scale
  whileTap={tapScale}          // 0.98x scale
  transition={transitionInstant}
>
  Click Me
</motion.button>
```

#### Accessibility Support

```tsx
import { getAccessibleTransition } from '@/shared/lib/animations';

// Automatically respects prefers-reduced-motion
<motion.div
  animate={{ opacity: 1, y: 0 }}
  transition={getAccessibleTransition(springStandard)}
>
```

When user has `prefers-reduced-motion` enabled, animations instantly complete (duration: 0).

#### Available Exports

- **Spring Presets**: `springStandard`, `springGentle`, `springBouncy`
- **Duration Transitions**: `transitionInstant`, `transitionFast`, `transitionNormal`, `transitionSlow`
- **Variants**: `fadeVariants`, `slideUpVariants`, `slideDownVariants`, `scaleVariants`, `slideFromLeftVariants`, `slideFromRightVariants`
- **Hover/Tap**: `hoverScale`, `tapScale`, `hoverScaleLarge`
- **Accessibility**: `prefersReducedMotion()`, `getAccessibleTransition()`

See `frontend/src/shared/lib/animations.ts` for complete documentation with 30+ code examples.

### Validation Rules

- ✅ Use GPU-accelerated properties only (`transform`, `opacity`)
- ✅ Always use `getAccessibleTransition()` for accessibility
- ✅ Import presets from `@/shared/lib/animations`
- ❌ DO NOT animate `width`, `height`, `top`, `left` (causes layout thrashing)
- ❌ DO NOT create custom spring configs (use presets)

---

## Breakpoint Tokens

**File**: `design-tokens.ts` → `breakpoints`, `containerMaxWidth`  
**Tailwind Classes**: `sm:`, `md:`, `lg:`, `xl:`, `2xl:`

### Responsive Breakpoints (Mobile-First)

| Token | Min-Width | Device Type | Tailwind Prefix |
|-------|-----------|-------------|----------------|
| `sm` | 320px | Small mobile (iPhone SE) | `sm:` |
| `md` | 768px | Tablet | `md:` |
| `lg` | 1024px | Desktop | `lg:` |
| `xl` | 1440px | Large desktop | `xl:` |
| `2xl` | 1600px | Wide desktop | `2xl:` |

### Container Max-Widths

| Breakpoint | Max-Width | Rationale |
|-----------|-----------|-----------|
| Mobile | 100% | Full width |
| Tablet | 768px | Constrained for readability |
| Desktop <1600px | 1280px | Comfortable reading width |
| Desktop ≥1600px | 1440px | Wider for large screens |

### Orientation Variants

The design system includes custom `portrait` and `landscape` variants:

```tsx
<div className="
  grid-cols-1
  md:portrait:grid-cols-2
  md:landscape:grid-cols-3
  lg:grid-cols-4
">
  {/* 1 col mobile, 2 col tablet portrait, 3 col tablet landscape, 4 col desktop */}
</div>
```

---

## Grid Configuration

**File**: `design-tokens.ts` → `grid`

### Content Grid Columns (Orientation-Aware)

| Breakpoint | Columns | Use Case |
|-----------|---------|----------|
| Mobile (<768px) | 1 | Single column layout |
| Tablet Portrait (768-1024px portrait) | 2 | Two-column grid |
| Tablet Landscape (768-1024px landscape) | 3 | Three-column grid |
| Desktop (>1024px) | 4 | Four-column grid |

### Grid Gutters (Spacing Between Items)

| Breakpoint | Gutter Size |
|-----------|-------------|
| Mobile | 16px |
| Tablet | 24px |
| Desktop | 32px |

---

## Usage Examples

### Example 1: Responsive Card Layout

```tsx
import { grid } from '@/shared/config/design-tokens';

<div className="
  grid
  grid-cols-1
  md:portrait:grid-cols-2
  md:landscape:grid-cols-3
  lg:grid-cols-4
  gap-md
  md:gap-lg
  lg:gap-xl
">
  {items.map(item => (
    <div className="
      bg-telegram-surface
      rounded-lg
      shadow-medium
      p-md
    ">
      {item.content}
    </div>
  ))}
</div>
```

### Example 2: Animated Modal

```tsx
import { motion } from 'framer-motion';
import { motion as motionTokens } from '@/shared/config/design-tokens';

<motion.div
  className="
    fixed inset-0
    bg-telegram-background
    p-lg
  "
  initial={{ opacity: 0, scale: 0.95 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.95 }}
  transition={motionTokens.spring}
>
  <div className="
    bg-telegram-surface
    rounded-lg
    shadow-xl
    p-xl
    max-w-container-md
    mx-auto
  ">
    Modal Content
  </div>
</motion.div>
```

### Example 3: Responsive Typography

```tsx
<article>
  <h1 className="
    text-2xl
    md:text-3xl
    lg:text-4xl
    font-bold
    leading-tight
    text-telegram-text
    mb-lg
  ">
    Page Title
  </h1>
  
  <p className="
    text-base
    md:text-lg
    leading-normal
    text-telegram-text
  ">
    Body paragraph with responsive sizing
  </p>
</article>
```

---

## Migration Guide

### Step 1: Audit Existing Component

Scan for hardcoded values:

```bash
# From project root
cd frontend
grep -r "padding: [0-9]" src/
grep -r "color: #" src/
grep -r "font-size: [0-9]" src/
```

### Step 2: Replace Hardcoded Values

**Before**:
```tsx
<div style={{ padding: '16px', backgroundColor: '#f5f5f5' }}>
  <h2 style={{ fontSize: '24px', fontWeight: '700' }}>Title</h2>
</div>
```

**After**:
```tsx
<div className="p-md bg-telegram-surface">
  <h2 className="text-2xl font-bold">Title</h2>
</div>
```

### Step 3: Test Responsiveness

```tsx
// Test at all 6 device sizes:
// 320px, 375px, 768px portrait, 768px landscape, 1440px, 1920px
```

### Common Patterns

| Old Pattern | New Pattern | Notes |
|------------|-------------|-------|
| `style={{ padding: '16px' }}` | `className="p-md"` | Use spacing tokens |
| `style={{ color: '#FF3366' }}` | `className="text-brand-primary"` | Use brand colors |
| `style={{ backgroundColor: '#ffffff' }}` | `className="bg-telegram-background"` | Use Telegram theme |
| `style={{ fontSize: '24px' }}` | `className="text-2xl"` | Use typography scale |
| `style={{ borderRadius: '8px' }}` | `className="rounded-md"` | Use border radius tokens |

---

## Troubleshooting

### Issue: Telegram theme colors not showing

**Solution**: Verify ThemeProvider is wrapping the app in `App.tsx`:

```tsx
import { ThemeProvider } from '@/app/providers/ThemeProvider';

<ThemeProvider>
  <App />
</ThemeProvider>
```

### Issue: Orientation variants not working

**Solution**: Check Tailwind plugin is installed in `tailwind.config.cjs`:

```js
plugins: [
  function({ addVariant }) {
    addVariant('portrait', '@media (orientation: portrait)');
    addVariant('landscape', '@media (orientation: landscape)');
  },
],
```

### Issue: Animations janky on mobile

**Solution**: Use GPU-accelerated properties only:

```tsx
// ❌ Bad (causes layout thrashing)
<motion.div animate={{ width: 300 }} />

// ✅ Good (GPU accelerated)
<motion.div animate={{ scale: 1.5, opacity: 1 }} />
```

---

## Validation Checklist

Before marking a component as "migrated":

- [ ] ✅ No hardcoded spacing values (use `p-md`, `m-lg`, `gap-sm`)
- [ ] ✅ No hardcoded colors (use `bg-telegram-*` or `bg-brand-*`)
- [ ] ✅ No hardcoded font sizes (use `text-{size}`)
- [ ] ✅ Responsive at all 6 device sizes (320px to 1920px)
- [ ] ✅ Grid columns adapt correctly (mobile: 1, tablet: 2/3, desktop: 4)
- [ ] ✅ Animations smooth (60fps on mobile)
- [ ] ✅ Accessible (contrast ratios ≥4.5:1, keyboard navigation)

---

## Resources

- **Specification**: [specs/007-responsive-design-system/spec.md](../../../../specs/007-responsive-design-system/spec.md)
- **Implementation Plan**: [specs/007-responsive-design-system/plan.md](../../../../specs/007-responsive-design-system/plan.md)
- **Data Model**: [specs/007-responsive-design-system/data-model.md](../../../../specs/007-responsive-design-system/data-model.md)
- **Validation Scenarios**: [specs/007-responsive-design-system/quickstart.md](../../../../specs/007-responsive-design-system/quickstart.md)
- **Constitution**: [.specify/memory/constitution.md](../../../../.specify/memory/constitution.md)

---

**Last Updated**: 2025-10-26  
**Maintained By**: FCKFSH Development Team  
**Questions?**: Check quickstart.md for validation scenarios and troubleshooting

---

## Changelog

### v1.1.0 (2025-10-26)
- ✅ **Added**: Complete animation system with iOS-like spring physics
- ✅ **Added**: Framer Motion helpers (`shared/lib/animations.ts`)
- ✅ **Added**: 3 spring presets, 6 animation variants, hover/tap animations
- ✅ **Added**: Accessibility support with `prefers-reduced-motion`
- ✅ **Updated**: Button, Modal, and Card components with animations
- ✅ **Validated**: 0 hardcoded spacing/color values (automated scans)
- ✅ **Performance**: CSS bundle 13.58 KB gzipped (target: <50KB)

### v1.0.0 (2025-10-19)
- 🚀 Initial design system release
- ✅ Design tokens for spacing, typography, colors, shadows, borders, motion
- ✅ Two-layer color system (Telegram + FCKFSH brand)
- ✅ Responsive breakpoints with orientation support
- ✅ Grid system with context-aware columns
- ✅ All pages migrated (Home, Shop, Brands, Shows, Admin)

