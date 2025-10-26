/**
 * Text Component: Body Text with Context-Aware Overflow
 * 
 * Provides consistent body text styles with support for:
 * - Single-line truncation with ellipsis
 * - Multi-line truncation with line-clamp
 * - Responsive text sizing
 * 
 * @module shared/ui/Typography/Text
 * @see specs/007-responsive-design-system/spec.md - FR-026 (Context-aware text overflow)
 */

import React from 'react';

// ============================================================================
// TYPES
// ============================================================================

export interface TextProps {
  /** Content to render */
  children: React.ReactNode;
  /** Text size (design token) */
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl';
  /** Font weight */
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  /** Line height */
  lineHeight?: 'tight' | 'snug' | 'normal' | 'relaxed';
  /** Text alignment */
  align?: 'left' | 'center' | 'right' | 'justify';
  /** Text color (Tailwind class or custom) */
  color?: string;
  /** Line clamp (1 = single-line truncate, 2+ = multi-line truncate) */
  lines?: 1 | 2 | 3 | 4 | 5 | 6;
  /** HTML element type to render */
  as?: 'p' | 'span' | 'div' | 'label';
  /** Additional CSS classes */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Text component with context-aware text overflow
 * 
 * Single-line truncation (lines=1):
 * - Uses text-overflow: ellipsis
 * - Suitable for titles, labels, single-line descriptions
 * 
 * Multi-line truncation (lines=2+):
 * - Uses -webkit-line-clamp
 * - Suitable for descriptions, previews, paragraphs
 * 
 * @example
 * ```tsx
 * // Single-line truncation
 * <Text lines={1} size="lg" weight="semibold">
 *   Very long product title that will be truncated...
 * </Text>
 * 
 * // Multi-line truncation (3 lines)
 * <Text lines={3} size="base" lineHeight="relaxed">
 *   Long product description that will wrap to multiple lines
 *   and show ellipsis after 3 lines...
 * </Text>
 * 
 * // No truncation
 * <Text size="base">
 *   Normal paragraph text that wraps naturally
 * </Text>
 * ```
 */
export function Text({
  children,
  size = 'base',
  weight = 'normal',
  lineHeight = 'normal',
  align,
  color = 'text-telegram-text',
  lines,
  as: Component = 'p',
  className = '',
  style,
}: TextProps): React.ReactElement {
  // Build base classes
  const baseClasses = [
    `text-${size}`,
    `font-${weight}`,
    `leading-${lineHeight}`,
    align && `text-${align}`,
    color,
  ].filter(Boolean);

  // Add line-clamp classes
  let truncateClasses: string[] = [];
  if (lines === 1) {
    // Single-line truncation
    truncateClasses = ['truncate'];
  } else if (lines && lines > 1) {
    // Multi-line truncation (Tailwind's line-clamp utility)
    truncateClasses = [`line-clamp-${lines}`];
  }

  // Combine all classes
  const classes = [...baseClasses, ...truncateClasses, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Component className={classes} style={style}>
      {children}
    </Component>
  );
}

/**
 * Paragraph: Alias for Text with p tag (semantic HTML)
 */
export function Paragraph(props: Omit<TextProps, 'as'>): React.ReactElement {
  return <Text {...props} as="p" />;
}

/**
 * Span: Alias for Text with span tag (inline text)
 */
export function Span(props: Omit<TextProps, 'as'>): React.ReactElement {
  return <Text {...props} as="span" />;
}

export default Text;


