/**
 * Grid Component: Responsive Grid Layout
 * 
 * Provides orientation-aware responsive grid with design token integration.
 * Automatically adapts columns based on screen size and device orientation.
 * 
 * @module shared/ui/Layout/Grid
 * @see specs/007-responsive-design-system/data-model.md - Grid Configuration
 */

import React from 'react';
import { grid } from '@/shared/config/design-tokens';

// ============================================================================
// TYPES
// ============================================================================

export interface GridProps {
  /** Content to render inside grid */
  children: React.ReactNode;
  /** Custom column configuration (overrides responsive defaults) */
  columns?: number | {
    mobile?: number;
    tabletPortrait?: number;
    tabletLandscape?: number;
    desktop?: number;
  };
  /** Gap between grid items (design token name) */
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  /** Responsive gap (different gaps per breakpoint) */
  responsiveGap?: {
    mobile?: string;
    tablet?: string;
    desktop?: string;
  };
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
 * Grid component with orientation-aware responsive columns
 * 
 * Default column configuration:
 * - Mobile (<768px): 1 column
 * - Tablet Portrait (768-1024px portrait): 2 columns
 * - Tablet Landscape (768-1024px landscape): 3 columns
 * - Desktop (>1024px): 4 columns
 * 
 * @example
 * ```tsx
 * // Default responsive grid
 * <Grid gap="md">
 *   {items.map(item => <ItemCard key={item.id} {...item} />)}
 * </Grid>
 * 
 * // Custom column configuration
 * <Grid columns={{ mobile: 1, tablet: 3, desktop: 6 }} gap="lg">
 *   {items.map(item => <ItemCard key={item.id} {...item} />)}
 * </Grid>
 * ```
 */
export function Grid({
  children,
  columns,
  gap = 'md',
  responsiveGap,
  className = '',
  style,
  as: Component = 'div',
}: GridProps): React.ReactElement {
  // Determine column classes
  let columnClasses: string;
  
  if (typeof columns === 'number') {
    // Fixed column count
    columnClasses = `grid-cols-${columns}`;
  } else if (columns) {
    // Custom responsive columns
    columnClasses = [
      columns.mobile && `grid-cols-${columns.mobile}`,
      columns.tabletPortrait && `md:portrait:grid-cols-${columns.tabletPortrait}`,
      columns.tabletLandscape && `md:landscape:grid-cols-${columns.tabletLandscape}`,
      columns.desktop && `lg:grid-cols-${columns.desktop}`,
    ]
      .filter(Boolean)
      .join(' ');
  } else {
    // Default responsive columns (orientation-aware)
    columnClasses = [
      `grid-cols-${grid.columns.mobile}`,
      `md:portrait:grid-cols-${grid.columns.tabletPortrait}`,
      `md:landscape:grid-cols-${grid.columns.tabletLandscape}`,
      `lg:grid-cols-${grid.columns.desktop}`,
    ].join(' ');
  }

  // Determine gap classes
  const gapClasses = responsiveGap
    ? [
        responsiveGap.mobile && `gap-${responsiveGap.mobile}`,
        responsiveGap.tablet && `md:gap-${responsiveGap.tablet}`,
        responsiveGap.desktop && `lg:gap-${responsiveGap.desktop}`,
      ]
        .filter(Boolean)
        .join(' ')
    : `gap-${gap}`;

  // Build final classes
  const classes = ['grid', columnClasses, gapClasses, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} style={style}>
      {children}
    </Component>
  );
}

/**
 * GridItem: Individual grid item with optional span configuration
 * Allows items to span multiple columns
 * 
 * @example
 * ```tsx
 * <Grid>
 *   <GridItem span={2}>Wide item (spans 2 columns)</GridItem>
 *   <GridItem>Normal item</GridItem>
 *   <GridItem>Normal item</GridItem>
 * </Grid>
 * ```
 */
export function GridItem({
  children,
  span = 1,
  className = '',
  style,
}: {
  children: React.ReactNode;
  span?: number;
  className?: string;
  style?: React.CSSProperties;
}): React.ReactElement {
  const spanClass = span > 1 ? `col-span-${span}` : '';
  
  return (
    <div className={`${spanClass} ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}

export default Grid;


