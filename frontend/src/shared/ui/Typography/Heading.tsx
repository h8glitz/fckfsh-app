/**
 * Heading Component: Responsive Typography for Headings
 * 
 * Provides consistent heading styles using design tokens.
 * Supports H1-H6 with responsive sizing and proper semantic HTML.
 * 
 * @module shared/ui/Typography/Heading
 * @see specs/007-responsive-design-system/data-model.md - Typography Tokens
 */

import React from 'react';
import { type FontSizeToken, type FontWeightToken, type LineHeightToken } from '@/shared/config/design-tokens';

// ============================================================================
// TYPES
// ============================================================================

export interface HeadingProps {
  /** Content to render */
  children: React.ReactNode;
  /** Semantic heading level (h1-h6) */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Visual size (can differ from semantic level) */
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  /** Font weight */
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  /** Line height */
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed';
  /** Text alignment */
  align?: 'left' | 'center' | 'right';
  /** Text color (Tailwind class or custom) */
  color?: string;
  /** Margin bottom spacing */
  marginBottom?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  /** Additional CSS classes */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Default size mapping for heading levels
 * Provides sensible defaults while allowing override
 */
const DEFAULT_SIZES: Record<number, string> = {
  1: '3xl',  // H1: 32px
  2: '2xl',  // H2: 24px
  3: 'xl',   // H3: 20px
  4: 'lg',   // H4: 18px
  5: 'base', // H5: 16px
  6: 'sm',   // H6: 14px
};

/**
 * Heading component with design token integration
 * 
 * Separates semantic meaning (level) from visual appearance (size).
 * Useful for SEO while maintaining design flexibility.
 * 
 * @example
 * ```tsx
 * // H1 with default size (3xl)
 * <Heading level={1}>Page Title</Heading>
 * 
 * // H2 that looks like H1
 * <Heading level={2} size="3xl">Section Title</Heading>
 * 
 * // Responsive heading with bottom margin
 * <Heading level={1} size="4xl" weight="bold" marginBottom="lg">
 *   Hero Title
 * </Heading>
 * ```
 */
export function Heading({
  children,
  level = 1,
  size,
  weight = 'bold',
  lineHeight = 'tight',
  align,
  color = 'text-telegram-text',
  marginBottom,
  className = '',
  style,
}: HeadingProps): React.ReactElement {
  // Determine component tag
  const Tag = `h${level}` as keyof JSX.IntrinsicElements;

  // Determine visual size (use default if not specified)
  const visualSize = size || DEFAULT_SIZES[level];

  // Build classes
  const classes = [
    `text-${visualSize}`,
    `font-${weight}`,
    `leading-${lineHeight}`,
    align && `text-${align}`,
    color,
    marginBottom && `mb-${marginBottom}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag className={classes} style={style}>
      {children}
    </Tag>
  );
}

/**
 * H1-H6: Convenience components for specific heading levels
 */
export function H1(props: Omit<HeadingProps, 'level'>): React.ReactElement {
  return <Heading {...props} level={1} />;
}

export function H2(props: Omit<HeadingProps, 'level'>): React.ReactElement {
  return <Heading {...props} level={2} />;
}

export function H3(props: Omit<HeadingProps, 'level'>): React.ReactElement {
  return <Heading {...props} level={3} />;
}

export function H4(props: Omit<HeadingProps, 'level'>): React.ReactElement {
  return <Heading {...props} level={4} />;
}

export function H5(props: Omit<HeadingProps, 'level'>): React.ReactElement {
  return <Heading {...props} level={5} />;
}

export function H6(props: Omit<HeadingProps, 'level'>): React.ReactElement {
  return <Heading {...props} level={6} />;
}

export default Heading;


