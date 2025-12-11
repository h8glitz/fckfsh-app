# Feature Specification: Fix Theme Tokenization - Extract Hardcoded Colors to Design Tokens

**Feature Branch**: `009-fix-theme-tokenization`  
**Created**: October 29, 2025  
**Status**: Draft  
**Input**: User description: "Fix theme tokenization - extract hardcoded colors to design tokens for light theme with dark theme infrastructure"

## Execution Flow (main)
```
1. Parse user description from Input
   → Feature: Extract hardcoded colors and create token-based theme system
2. Extract key concepts from description
   → Actors: Developers, UI designers, end users
   → Actions: Extract colors, create tokens, refactor components, prepare dark theme infrastructure
   → Data: Color values from components, design token definitions
   → Constraints: Must preserve existing light theme appearance, no visual changes
3. Fill User Scenarios & Testing section
   → Verify all components use tokens instead of hardcoded values
4. Generate Functional Requirements
   → Extract colors, create token system, refactor components, infrastructure for dark theme
5. Identify Key Entities
   → Design tokens, theme configuration, component color mappings
6. Run Review Checklist
   → Specification is complete and testable
7. Return: SUCCESS (spec ready for planning)
```

---

## ⚡ Quick Guidelines
- ✅ Focus on WHAT needs to be extracted and tokenized
- ✅ Focus on WHY the current hardcoded approach is problematic
- ❌ Avoid HOW to implement the token system technically

---

## Clarifications

### Session 2025-10-29
- Q: Token Naming Convention - Which naming convention should be used? → A: Flat semantic (e.g., `text-primary`, `bg-surface`, `border-default`)
- Q: Opacity Handling - How should opacity be handled in the token system? → A: Both predefined opaque tokens (e.g., `bg-overlay`) and ability to apply opacity utilities to base tokens
- Q: Color Consolidation - How should similar but slightly different shades be handled? → A: Consolidate similar shades into single token if difference is imperceptible (improves consistency)
- Q: Telegram Theme Integration - How should design tokens relate to Telegram's native theme? → A: Design tokens override Telegram theme (full control, custom branding)
- Q: Migration Validation - How should visual parity be validated after tokenization? → A: Both automated screenshot comparison and manual review of flagged differences

---

## Problem Statement

The application currently has hardcoded color values scattered throughout all components using Tailwind CSS arbitrary values (e.g., `bg-[#121212]`, `text-[#4a4a4a]`, `border-[#333333]`). This creates several issues:

1. **Inconsistency**: Same colors defined differently across components (e.g., slightly different shades of black/gray like `#4a4a4a`, `#494949`, `#4b4b4b` that are imperceptibly different)
2. **Maintainability**: Changing colors requires finding and replacing values in hundreds of locations
3. **No Theme Support**: Impossible to implement dark mode or alternative themes without touching every component
4. **Design System Violation**: Violates design system principles where colors should be centrally managed

The application is currently locked to a light theme with no ability to support theme switching.

## User Scenarios & Testing *(mandatory)*

### Primary User Story
As a developer working on the application, I need all color values to be managed through a centralized token system so that I can:
- Maintain visual consistency across the entire application
- Easily modify the color scheme without touching individual components
- Prepare the infrastructure for dark theme support in the future
- Ensure the current light theme appearance remains exactly the same after tokenization

### Acceptance Scenarios

1. **Given** the application uses hardcoded color values in components, **When** tokenization is complete, **Then** all components MUST use design tokens instead of hardcoded hex/RGB values while maintaining identical visual appearance

2. **Given** design tokens are defined for the light theme, **When** a designer wants to change a primary color, **Then** they MUST be able to change it in one central location (token definition) and have it apply everywhere that token is used

3. **Given** the token system is implemented, **When** a developer creates a new component, **Then** they MUST only use design tokens for colors, not arbitrary hardcoded values

4. **Given** the application currently displays in light theme, **When** tokenization is complete, **Then** the visual appearance MUST remain identical to the current state (no colors should change)

5. **Given** the token system includes theme infrastructure, **When** dark theme is implemented in the future, **Then** it MUST be possible to define dark theme tokens without modifying component code

6. **Given** tokenization migration is complete, **When** visual validation is performed, **Then** automated screenshot comparison MUST be run across all pages/components and any flagged differences MUST be manually reviewed to ensure visual parity

### Edge Cases

- What happens when a component uses a color that doesn't have a matching token? (System MUST provide a comprehensive token set covering all existing colors)
- How does the system handle gradients, shadows, and opacity variations? (Tokens MUST support all CSS color use cases including RGBA, gradients, and both predefined opaque tokens and composable opacity utilities)
- What happens when Tailwind's built-in colors (e.g., `text-white`, `bg-gray-400`) are used? (These MUST also be replaced with tokens for consistency)
- How does the system maintain backward compatibility during migration? (Migration MUST be complete in one phase, not gradual)

## Requirements *(mandatory)*

### Functional Requirements

#### Color Extraction
- **FR-001**: System MUST identify and catalog all hardcoded color values currently used across all components
- **FR-002**: System MUST identify all Tailwind utility color classes (e.g., `bg-white`, `text-gray-400`) used across components
- **FR-003**: System MUST extract unique color values and group semantically similar colors (e.g., various shades of gray used for backgrounds)
- **FR-004**: System MUST consolidate imperceptibly different color shades (e.g., `#4a4a4a`, `#494949`) into single unified token values to improve consistency while maintaining visual appearance

#### Token System
- **FR-005**: System MUST define semantic design tokens using flat naming convention (e.g., `text-primary`, `bg-surface`, `border-default`) that describe the purpose of colors rather than their appearance (e.g., "dark-gray-1")
- **FR-006**: System MUST assign all extracted colors to light theme tokens
- **FR-007**: System MUST provide tokens for all common use cases including:
  - Backgrounds (primary, secondary, tertiary)
  - Text colors (primary, secondary, hint, disabled)
  - Borders (default, strong, subtle)
  - Interactive states (hover, active, focus, disabled)
  - Semantic colors (success, warning, error, info)
  - Surfaces (cards, modals, overlays)
  - Opacity variations (predefined opaque tokens for common cases + support for composable opacity utilities)

#### Component Refactoring
- **FR-008**: System MUST replace all hardcoded color values in components with corresponding design tokens
- **FR-009**: System MUST replace all Tailwind utility color classes with token-based equivalents
- **FR-010**: System MUST maintain exact same visual output after refactoring (pixel-perfect match)
- **FR-011**: System MUST update components to reference tokens through a consistent mechanism accessible throughout the component tree

#### Dark Theme Infrastructure
- **FR-012**: System MUST create the structure and mechanisms needed to support theme switching without implementing the actual dark theme
- **FR-013**: System MUST provide a way to define alternative theme token sets (for future dark theme implementation)
- **FR-014**: System MUST NOT implement or activate dark theme (this will be done in future work)
- **FR-015**: System MUST provide clear documentation and examples showing how to add a dark theme in the future

#### Integration Requirements
- **FR-016**: Token system MUST override Telegram WebApp theme parameters to maintain custom branding and full design control (existing integration in `frontend/src/shared/lib/theme.ts` may be preserved for future use but design tokens take precedence)
- **FR-017**: Token system MUST work seamlessly with Tailwind CSS configuration
- **FR-018**: Token system MUST support use in both TSX/JSX components and CSS stylesheets

### Key Entities *(data involved)*

- **Design Token**: A named reference to a design decision (color value), consisting of:
  - Token name (semantic identifier)
  - Token value (CSS color value)
  - Token category (background, text, border, etc.)
  - Theme association (light theme in this phase)

- **Theme Configuration**: A collection of design tokens defining a complete visual theme:
  - Theme identifier (e.g., "light", "dark")
  - Complete set of token definitions
  - Independent from Telegram theme parameters (design tokens override Telegram theme for custom branding)

- **Component Color Reference**: The usage of a design token within a component:
  - Component identifier
  - Token being referenced
  - Color property being set (background, text, border, etc.)

### Non-Functional Requirements

- **NFR-001**: Token names MUST be clear, self-documenting, and follow flat semantic naming convention (e.g., `text-primary`, `bg-surface`, not hierarchical or prefixed)
- **NFR-002**: Token system MUST have zero performance impact compared to current hardcoded approach
- **NFR-003**: Token definitions MUST be easily discoverable by developers (IDE autocomplete, documentation)
- **NFR-004**: Migration MUST NOT break any existing functionality or visual appearance
- **NFR-005**: Visual parity MUST be validated through automated screenshot comparison of all pages/components with manual review of any flagged differences

### Out of Scope

- **OOS-001**: Actual dark theme implementation (colors, testing, activation)
- **OOS-002**: Theme switching UI controls
- **OOS-003**: User preference storage for theme selection
- **OOS-004**: Redesigning the visual appearance or color scheme
- **OOS-005**: Animation or transition effects for theme switching

---

## Review & Acceptance Checklist

### Content Quality
- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

### Requirement Completeness
- [x] No [NEEDS CLARIFICATION] markers remain
- [x] Requirements are testable and unambiguous  
- [x] Success criteria are measurable
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

### UI/UX Requirements
- [x] Visual design described in terms of design tokens (core focus of this spec)
- [x] Responsive behavior specified (existing responsive behavior must be preserved)
- [x] Accessibility requirements included (existing accessibility must be preserved)
- [x] Telegram theme integration considered (FR-016 addresses this)

---

## Success Criteria

This feature will be considered successfully implemented when:

1. **Zero Hardcoded Colors**: No component contains hardcoded color values (hex, RGB, or Tailwind utility classes)
2. **Visual Parity**: Application appears identical before and after tokenization, validated through automated screenshot comparison with manual review of differences
3. **Token Coverage**: Design token system covers 100% of color use cases in the application
4. **Dark Theme Ready**: Infrastructure exists to add dark theme without modifying components
5. **Documentation**: Clear examples and guidance exist for adding new themes

---

## Execution Status
*Updated by main() during processing*

- [x] User description parsed
- [x] Key concepts extracted
- [x] Ambiguities marked (none found)
- [x] User scenarios defined
- [x] Requirements generated
- [x] Entities identified
- [x] Review checklist passed

---

## Dependencies and Assumptions

### Dependencies
- Existing Telegram theme integration (`frontend/src/shared/lib/theme.ts`) - will be overridden by design tokens
- Tailwind CSS configuration
- React component architecture
- Current color usage patterns in all components

### Assumptions
- All current colors are intentional and should be preserved as-is
- Semantic token naming will be preferred over descriptive naming (e.g., "text-primary" over "dark-gray-text")
- Future dark theme will use the same semantic token names with different values
- Developers will be trained or guided to use tokens instead of hardcoded values going forward

---
