/**
 * Stack Component: Vertical/Horizontal Spacing Utility
 * 
 * Provides consistent spacing between child elements using design tokens.
 * Supports both vertical (column) and horizontal (row) stacking.
 * 
 * @module shared/ui/Layout/Stack
 * @see specs/007-responsive-design-system/data-model.md - Spacing Tokens
 */

import React from 'react';
import { type SpacingToken } from '@/shared/config/design-tokens';

// ============================================================================
// TYPES
// ============================================================================

export interface StackProps {
  /** Content to render inside stack */
  children: React.ReactNode;
  /** Direction of stack layout */
  direction?: 'vertical' | 'horizontal' | 'row' | 'column';
  /** Spacing between items (design token) */
  spacing?: SpacingToken;
  /** Align items along cross axis */
  align?: 'start' | 'center' | 'end' | 'stretch';
  /** Justify items along main axis */
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  /** Wrap items to next line */
  wrap?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
  /** HTML element type to render */
  as?: keyof JSX.IntrinsicElements;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Stack component for consistent spacing between elements
 * 
 * Automatically applies spacing using gap utility (Flexbox/Grid gap).
 * No need for margin hacks - clean and predictable spacing.
 * 
 * @example
 * ```tsx
 * // Vertical stack (default)
 * <Stack spacing="md">
 *   <div>Item 1</div>
 *   <div>Item 2</div>
 *   <div>Item 3</div>
 * </Stack>
 * 
 * // Horizontal stack
 * <Stack direction="horizontal" spacing="sm" align="center">
 *   <button>Cancel</button>
 *   <button>Submit</button>
 * </Stack>
 * ```
 */
export function Stack({
  children,
  direction = 'vertical',
  spacing = 'md',
  align,
  justify,
  wrap = false,
  className = '',
  style,
  as: Component = 'div',
}: StackProps): React.ReactElement {
  // Normalize direction
  const isHorizontal = direction === 'horizontal' || direction === 'row';
  const isVertical = direction === 'vertical' || direction === 'column';

  // Build flex direction class
  const directionClass = isHorizontal ? 'flex-row' : 'flex-col';

  // Build align class
  const alignClass = align
    ? {
        start: 'items-start',
        center: 'items-center',
        end: 'items-end',
        stretch: 'items-stretch',
      }[align]
    : '';

  // Build justify class
  const justifyClass = justify
    ? {
        start: 'justify-start',
        center: 'justify-center',
        end: 'justify-end',
        between: 'justify-between',
        around: 'justify-around',
        evenly: 'justify-evenly',
      }[justify]
    : '';

  // Build wrap class
  const wrapClass = wrap ? 'flex-wrap' : '';

  // Build final classes
  const classes = [
    'flex',
    directionClass,
    `gap-${spacing}`,
    alignClass,
    justifyClass,
    wrapClass,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} style={style}>
      {children}
    </Component>
  );
}

/**
 * VStack: Vertical Stack (alias for Stack with direction="vertical")
 * 
 * @example
 * ```tsx
 * <VStack spacing="lg">
 *   <h1>Title</h1>
 *   <p>Paragraph</p>
 *   <button>Action</button>
 * </VStack>
 * ```
 */
export function VStack(props: Omit<StackProps, 'direction'>): React.ReactElement {
  return <Stack {...props} direction="vertical" />;
}

/**
 * HStack: Horizontal Stack (alias for Stack with direction="horizontal")
 * 
 * @example
 * ```tsx
 * <HStack spacing="sm" align="center">
 *   <Icon name="check" />
 *   <span>Success</span>
 * </HStack>
 * ```
 */
export function HStack(props: Omit<StackProps, 'direction'>): React.ReactElement {
  return <Stack {...props} direction="horizontal" />;
}

export default Stack;


