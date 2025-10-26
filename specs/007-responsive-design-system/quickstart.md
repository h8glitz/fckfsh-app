# Quickstart Validation: Design System & Responsive Layout

**Feature**: 007-responsive-design-system  
**Date**: 2025-10-19  
**Status**: Ready for execution after implementation

## Purpose

This document provides step-by-step validation scenarios to verify the design system implementation meets all functional and non-functional requirements. Execute these scenarios **after implementation** to confirm compliance.

---

## Prerequisites

- Design system implemented (`frontend/src/shared/config/design-tokens.ts`)
- Tailwind configured with token system
- All pages migrated to use design tokens
- Development server running (`npm run dev`)

---

## Scenario 1: Responsive Layout Validation

**Requirement**: FR-001, FR-002, FR-003 - Responsive display on all screen sizes

**Steps**:

1. **Open Chrome DevTools** (F12 → Toggle Device Toolbar)

2. **Test Mobile (320px - iPhone SE)**:
   ```
   - Set viewport: 320 x 568
   - Navigate: Home → Shop → Brands → Shows → Profile
   - Verify: No horizontal scrolling on any page
   - Verify: Touch targets ≥44x44px (button height, card tap area)
   - Verify: Text readable without pinch-zoom
   - Verify: Grid layout shows 1 column
   ```
   **Expected**: All content fits, single-column layout, no horizontal scroll

3. **Test Mobile (375px - iPhone 12/13)**:
   ```
   - Set viewport: 375 x 667
   - Repeat navigation test
   - Verify: Still 1 column, increased padding
   ```

4. **Test Tablet Portrait (768px - iPad)**:
   ```
   - Set viewport: 768 x 1024
   - Rotate: Portrait orientation
   - Navigate all pages
   - Verify: Grid layout shows 2 columns
   - Verify: Sidebar/navigation adapts
   ```
   **Expected**: 2-column grid, comfortable spacing

5. **Test Tablet Landscape (1024px - iPad horizontal)**:
   ```
   - Set viewport: 1024 x 768
   - Rotate: Landscape orientation
   - Navigate all pages
   - Verify: Grid layout shows 3 columns
   - Verify: Content doesn't feel cramped
   ```
   **Expected**: 3-column grid, generous spacing

6. **Test Desktop (1440px)**:
   ```
   - Set viewport: 1440 x 900
   - Navigate all pages
   - Verify: Grid layout shows 4 columns
   - Verify: Content max-width constrained (1280px)
   - Verify: Content centered, not stretched
   ```
   **Expected**: 4-column grid, centered content

7. **Test Wide Desktop (1920px)**:
   ```
   - Set viewport: 1920 x 1080
   - Navigate all pages
   - Verify: Content max-width still constrained (1440px)
   - Verify: Large margins on sides
   ```
   **Expected**: Wider max-width (1440px), still centered

**Pass Criteria**: 
- ✅ All 6 device sizes display without horizontal scroll
- ✅ Grid columns match spec (1/2/3/4)
- ✅ Content max-widths respect breakpoint rules

---

## Scenario 2: Spacing Consistency Check

**Requirement**: FR-006 - All spacing follows consistent scale

**Steps**:

1. **Visual Inspection**:
   - Open any page (e.g., Shop)
   - Use browser DevTools (F12 → Elements tab)
   - Inspect 10 random elements (cards, buttons, sections)
   - Check computed styles for `margin`, `padding`, `gap`

2. **Automated Scan** (run in terminal):
   ```bash
   cd frontend
   # Scan for hardcoded spacing values (should return 0)
   grep -r "padding: [0-9]" src/pages/ src/shared/ui/ src/features/ src/widgets/
   grep -r "margin: [0-9]" src/pages/ src/shared/ui/ src/features/ src/widgets/
   grep -r "gap: [0-9]" src/pages/ src/shared/ui/ src/features/ src/widgets/
   ```
   **Expected**: No matches (all spacing uses Tailwind classes)

3. **Validate Spacing Scale**:
   - Check common patterns:
     - Button padding: 8px (spacing.sm) ✓
     - Card padding: 16px (spacing.md) ✓
     - Section gaps: 24px (spacing.lg) ✓
     - Page margins: 32px (spacing.xl) ✓

4. **Check Tailwind Classes**:
   ```bash
   # Verify only token-based classes used
   grep -r "p-\[.*px\]" src/  # Should return 0 (no arbitrary values)
   grep -r "m-\[.*px\]" src/  # Should return 0 (no arbitrary values)
   ```

**Pass Criteria**:
- ✅ 0 hardcoded spacing values found
- ✅ All spacing values are multiples of 4px
- ✅ Spacing scale visually consistent across pages

---

## Scenario 3: Color Token Compliance

**Requirement**: FR-011, FR-015 - All colors use design tokens (Telegram + brand)

**Steps**:

1. **Automated Color Scan** (run in terminal):
   ```bash
   cd frontend
   # Scan for hardcoded color values (should return 0)
   grep -r "color: #" src/pages/ src/shared/ui/ src/features/ src/widgets/
   grep -r "background: #" src/pages/ src/shared/ui/ src/features/ src/widgets/
   grep -r "border.*: #" src/pages/ src/shared/ui/ src/features/ src/widgets/
   ```
   **Expected**: No matches (all colors use tokens)

2. **Verify Telegram Theme Integration**:
   - Open app in Telegram Web App environment
   - Check browser DevTools → Elements → :root styles
   - Verify CSS custom properties exist:
     ```css
     --tg-theme-bg-color: #ffffff
     --tg-theme-secondary-bg-color: #f5f5f5
     --tg-theme-text-color: #000000
     ```

3. **Test Hybrid Color System**:
   - Inspect a page background: Should use `var(--tg-theme-bg-color)`
   - Inspect a card surface: Should use `var(--tg-theme-secondary-bg-color)`
   - Inspect a primary button: Should use `#FF3366` (brand primary)
   - Inspect a link: Should use `#FF3366` (brand primary, NOT Telegram link color)

4. **Visual Verification**:
   - Navigate all pages
   - Verify backgrounds/surfaces have neutral color (Telegram theme)
   - Verify buttons/links have brand colors (pink #FF3366, purple #6C5CE7)

**Pass Criteria**:
- ✅ 0 hardcoded hex color values found in components
- ✅ Telegram theme CSS variables present
- ✅ Hybrid system works (backgrounds = Telegram, interactions = brand)

---

## Scenario 4: Typography Scale Validation

**Requirement**: FR-007 - All typography follows consistent scale

**Steps**:

1. **Visual Hierarchy Check**:
   - Open any content page (e.g., News)
   - Identify typography elements:
     - Page title: 32px (fontSize.3xl) ✓
     - Section heading: 24px (fontSize.2xl) ✓
     - Subheading: 20px (fontSize.xl) ✓
     - Body text: 16px (fontSize.base) ✓
     - Caption: 14px (fontSize.sm) ✓
     - Label: 12px (fontSize.xs) ✓

2. **Automated Font Size Scan**:
   ```bash
   cd frontend
   # Scan for hardcoded font sizes (should return 0)
   grep -r "font-size: [0-9]" src/pages/ src/shared/ui/ src/features/ src/widgets/
   grep -r "text-\[.*px\]" src/  # Arbitrary Tailwind values
   ```
   **Expected**: No matches

3. **Line Height Check**:
   - Inspect heading elements: Should have `line-height: 1.2` (tight)
   - Inspect body text: Should have `line-height: 1.5` (normal)
   - Inspect long-form content: Should have `line-height: 1.625` (relaxed)

4. **Font Weight Check**:
   - Headings: 700 (bold)
   - Subheadings: 600 (semibold)
   - Body text: 400 (normal)
   - Buttons: 600 (semibold)

**Pass Criteria**:
- ✅ 0 hardcoded font-size values found
- ✅ All text sizes match typography scale (12, 14, 16, 18, 20, 24, 32, 40px)
- ✅ Line heights appropriate for text type

---

## Scenario 5: Animation Smoothness Test

**Requirement**: FR-010 - iOS-like spring physics animations

**Steps**:

1. **Test Button Hover/Press**:
   - Hover over primary button
   - Observe transition smoothness
   - Expected: Smooth color transition (100ms instant)

2. **Test Modal Open/Close**:
   - Open a modal/dialog
   - Observe entrance animation
   - Expected: Smooth spring animation (300ms normal)
   - Close modal
   - Expected: Smooth exit animation

3. **Test Page Transitions**:
   - Navigate between pages
   - Observe route transition
   - Expected: Smooth spring animation (500ms slow, springGentle)

4. **Test Mobile Performance**:
   - Switch to mobile viewport (375px)
   - Test same animations
   - Verify: No janky animations on mobile

5. **Test Reduced Motion**:
   - Enable "Reduce Motion" in OS settings
   - Refresh page
   - Verify: Animations either removed or simplified
   ```css
   @media (prefers-reduced-motion: reduce) {
     /* Animations should be instant or disabled */
   }
   ```

**Pass Criteria**:
- ✅ All animations smooth (60fps) on desktop
- ✅ Animations performant on mobile (no jank)
- ✅ Spring physics feels natural (iOS-like)
- ✅ Reduced motion preference respected

---

## Scenario 6: Telegram Theme Integration Test

**Requirement**: FR-015 - Hybrid Telegram theme integration

**Steps**:

1. **Test in Telegram Web App**:
   - Open app in Telegram (real environment)
   - Observe default theme colors
   - Backgrounds/surfaces: Should match Telegram's light theme

2. **Test Theme Change (if supported)**:
   - Change Telegram theme (Settings → Chat Settings → Theme)
   - Observe app background/surface colors update
   - Verify: Brand colors (buttons, links) remain unchanged

3. **Test Fallback Colors**:
   - Open app outside Telegram (direct browser URL)
   - Verify: Graceful fallback to default light theme
   - No missing styles or broken layouts

4. **Visual Consistency Check**:
   - Compare side-by-side: Telegram chat UI vs FCKFSH app UI
   - Backgrounds should feel native (same color palette)
   - Brand elements (buttons, badges) should stand out

**Pass Criteria**:
- ✅ App backgrounds match Telegram theme colors
- ✅ Brand colors remain consistent (don't change with Telegram theme)
- ✅ Fallback colors work outside Telegram environment
- ✅ Visual consistency with Telegram native UI

---

## Scenario 7: Text Overflow Behavior

**Requirement**: FR-026 - Context-aware text overflow

**Steps**:

1. **Test Single-Line Truncation**:
   - Find a product card with long title
   - Expected: Title truncates with ellipsis (...) on single line
   - CSS: `text-overflow: ellipsis; white-space: nowrap; overflow: hidden;`

2. **Test Multi-Line Truncation**:
   - Find a product description (multi-line text)
   - Expected: Description wraps to 2-3 lines, ellipsis on final line
   - CSS: `-webkit-line-clamp: 3; display: -webkit-box;`

3. **Test Edge Cases**:
   - Very long brand name (50+ characters)
   - Very long user message (500+ characters)
   - URL in text (should break properly)
   - RTL text (Arabic/Hebrew) - future consideration

4. **Accessibility Check**:
   - Inspect truncated text element
   - Verify: Full text still accessible to screen readers (not cut off in DOM)
   - Hover tooltip (optional): Shows full text

**Pass Criteria**:
- ✅ Single-line elements truncate with ellipsis
- ✅ Multi-line elements wrap gracefully (2-3 lines max)
- ✅ No text overflow beyond container bounds
- ✅ Accessible to screen readers

---

## Scenario 8: Grid Column Adaptation

**Requirement**: FR-023 - Grid adapts to screen size AND orientation

**Steps**:

1. **Test Mobile (<768px)**:
   - View Shop page
   - Expected: 1 column grid
   - Count items per row: Should be 1

2. **Test Tablet Portrait (768px portrait)**:
   - View Shop page in portrait mode
   - Expected: 2 column grid
   - Count items per row: Should be 2

3. **Test Tablet Landscape (768px landscape)**:
   - Rotate tablet to landscape
   - Expected: 3 column grid
   - Count items per row: Should be 3

4. **Test Desktop (>1024px)**:
   - View Shop page on desktop
   - Expected: 4 column grid
   - Count items per row: Should be 4

5. **Test Orientation Change**:
   - On tablet viewport, rotate device
   - Expected: Grid columns update instantly (portrait: 2, landscape: 3)
   - No layout shift or jank

**Pass Criteria**:
- ✅ Grid columns match specification per breakpoint
- ✅ Orientation changes trigger correct column count
- ✅ Grid gutters scale with screen size (16px/24px/32px)
- ✅ Items maintain aspect ratio during resize

---

## Scenario 9: Visual Regression Test

**Requirement**: NFR-005 - Visual changes achievable via tokens only (no redesign)

**Steps**:

1. **Capture Before Screenshots** (pre-implementation):
   - Home page (mobile, tablet, desktop)
   - Shop page (all device sizes)
   - Brand page (all device sizes)
   - Shows page (all device sizes)
   - Profile page (all device sizes)
   - Admin page (all device sizes)

2. **Capture After Screenshots** (post-implementation):
   - Same pages, same viewports

3. **Compare Side-by-Side**:
   - Use image diff tool (Pixelmatch, Percy, Chromatic)
   - Identify differences:
     - Spacing adjustments: ACCEPTABLE (standardization)
     - Color changes: ACCEPTABLE only if Telegram theme integration
     - Layout shifts: UNACCEPTABLE (should be identical)
     - Component redesigns: UNACCEPTABLE (only standardization, no redesign)

4. **User Testing** (optional):
   - Show before/after to 3-5 users
   - Ask: "Do these look like the same app?"
   - Expected: Users say "yes, just cleaner/more consistent"

**Pass Criteria**:
- ✅ Overall visual design unchanged (users recognize the app)
- ✅ Spacing more consistent (positive change)
- ✅ Colors consistent (Telegram integration acceptable)
- ✅ No major layout shifts or component redesigns

---

## Scenario 10: Accessibility Validation

**Requirement**: FR-024, FR-025 - Accessibility compliance

**Steps**:

1. **Contrast Ratio Check**:
   - Use browser extension: Axe DevTools or WAVE
   - Scan all pages for contrast issues
   - Expected: All text ≥4.5:1 contrast ratio
   - Brand colors tested on both Telegram light/dark backgrounds

2. **Focus Indicators**:
   - Press Tab key repeatedly
   - Navigate through all interactive elements
   - Expected: Visible focus ring on all buttons, links, inputs
   - Focus ring color: Brand primary or sufficient contrast

3. **Keyboard Navigation**:
   - Navigate entire app with keyboard only (no mouse)
   - Expected: All functionality accessible via keyboard
   - Tab order logical (left-to-right, top-to-bottom)

4. **Screen Reader Test**:
   - Enable VoiceOver (Mac) or NVDA (Windows)
   - Navigate Home page
   - Expected: All content announced correctly
   - Truncated text fully read by screen reader

5. **Automated Accessibility Scan**:
   ```bash
   # Run axe-core (if installed)
   npm run test:a11y
   ```
   Expected: 0 critical accessibility issues

**Pass Criteria**:
- ✅ All text meets 4.5:1 contrast ratio
- ✅ Visible focus indicators on all interactive elements
- ✅ Full keyboard navigation support
- ✅ Screen reader announces all content correctly
- ✅ 0 critical accessibility issues from automated scan

---

## Performance Validation

**Requirements**: NFR-001, NFR-002 - Performance constraints

### Test 1: Layout Reflow Performance

```bash
# Open Chrome DevTools → Performance tab
# Record performance while resizing browser window
# Look for "Layout" events in timeline
# Expected: Each layout event <100ms
```

**Pass Criteria**: ✅ Layout reflow completes within 100ms

### Test 2: CSS Bundle Size

```bash
cd frontend
npm run build
# Check dist/assets/*.css file size
# Expected: Theme-related CSS <50KB
```

**Pass Criteria**: ✅ CSS bundle <50KB (gzipped)

### Test 3: Animation Performance

```bash
# Open Chrome DevTools → Rendering tab
# Enable "FPS Meter"
# Test animations (modal open, page transition)
# Expected: Consistent 60fps
```

**Pass Criteria**: ✅ Animations maintain 60fps

---

## Final Checklist

Before marking this feature complete, verify ALL scenarios pass:

- [ ] ✅ Scenario 1: Responsive layout (6 device sizes)
- [ ] ✅ Scenario 2: Spacing consistency (0 hardcoded values)
- [ ] ✅ Scenario 3: Color token compliance (0 hardcoded colors)
- [ ] ✅ Scenario 4: Typography scale (all sizes from tokens)
- [ ] ✅ Scenario 5: Animation smoothness (iOS-like spring physics)
- [ ] ✅ Scenario 6: Telegram theme integration (hybrid system works)
- [ ] ✅ Scenario 7: Text overflow (context-aware ellipsis/wrap)
- [ ] ✅ Scenario 8: Grid column adaptation (orientation-aware)
- [ ] ✅ Scenario 9: Visual regression (no unintended changes)
- [ ] ✅ Scenario 10: Accessibility validation (WCAG AA compliant)

- [ ] ✅ Performance: Layout reflow <100ms
- [ ] ✅ Performance: CSS bundle <50KB
- [ ] ✅ Performance: Animations 60fps

**Total Scenarios**: 10 functional + 3 performance = **13 validation points**

---

## Troubleshooting

### Issue: Hardcoded values found in scan

**Solution**: Replace with Tailwind classes using design tokens
```bash
# Example fix
- <div style={{ padding: '16px' }}>
+ <div className="p-md">
```

### Issue: Grid columns not adapting

**Solution**: Check Tailwind orientation plugin is installed and configured

### Issue: Telegram theme colors not working

**Solution**: Verify CSS custom properties defined in `:root`, fallback values present

### Issue: Animations janky on mobile

**Solution**: Use GPU-accelerated properties only (`transform`, `opacity`), avoid animating `width`/`height`

---

## Success Criteria Summary

**Feature is COMPLETE when**:
- ✅ All 10 functional scenarios pass
- ✅ All 3 performance tests pass
- ✅ 0 hardcoded spacing/color values found in automated scans
- ✅ Visual regression confirms no unintended design changes
- ✅ Accessibility audit shows 0 critical issues

---

*Quickstart scenarios ready for execution: 2025-10-19*  
*Execute after implementation via /tasks command*  
*All scenarios align with Constitution v1.4.0 Principle X (User Experience Excellence)*

