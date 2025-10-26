/**
 * Container Component: Responsive Max-Width Container
 * 
 * Provides responsive max-width constraints for content areas.
 * Follows design token system for consistent container sizing.
 * 
 * @module shared/ui/Layout/Container
 * @see specs/007-responsive-design-system/data-model.md - Grid Configuration
 */

import React from 'react';
import { containerMaxWidth, type BreakpointToken } from '@/shared/config/design-tokens';

// ============================================================================
// TYPES
// ============================================================================

export interface ContainerProps {
  /** Content to render inside container */
  children: React.ReactNode;
  /** Maximum width constraint (sm, md, lg, xl) */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  /** Center the container horizontally */
  center?: boolean;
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
 * Container component with responsive max-width
 * 
 * Max-widths based on screen size:
 * - sm: 100% (mobile full-width)
 * - md: 768px (tablet constrained)
 * - lg: 1280px (desktop <1600px)
 * - xl: 1440px (desktop ≥1600px)
 * 
 * @example
 * ```tsx
 * <Container maxWidth="lg" center>
 *   <h1>Page Content</h1>
 * </Container>
 * ```
 */
export function Container({
  children,
  maxWidth = 'lg',
  center = true,
  className = '',
  style,
  as: Component = 'div',
}: ContainerProps): React.ReactElement {
  // Build Tailwind classes
  const classes = [
    'w-full',
    `max-w-container-${maxWidth}`,
    center && 'mx-auto',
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
 * ContainerFluid: Full-width container without max-width constraint
 * Useful for hero sections or full-width backgrounds
 * 
 * @example
 * ```tsx
 * <ContainerFluid>
 *   <div className="bg-telegram-background">Full width content</div>
 * </ContainerFluid>
 * ```
 */
export function ContainerFluid({
  children,
  className = '',
  style,
  as: Component = 'div',
}: Omit<ContainerProps, 'maxWidth' | 'center'>): React.ReactElement {
  return (
    <Component className={`w-full ${className}`} style={style}>
      {children}
    </Component>
  );
}

export default Container;


