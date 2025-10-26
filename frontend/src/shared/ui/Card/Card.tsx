/**
 * Card Component: Design Token Integration + iOS-like Animations
 * 
 * Card surface component using:
 * - Telegram theme for background (surface color)
 * - Brand colors for optional borders
 * - Design tokens for padding, border-radius, and shadows
 * - iOS-like hover/tap animations for interactive cards
 * 
 * @module shared/ui/Card
 * @see specs/007-responsive-design-system/tasks.md - T021, T052
 */

import React from 'react';
import { motion } from 'framer-motion';
import { 
  hoverScale, 
  tapScale, 
  transitionFast, 
  getAccessibleTransition 
} from '@/shared/lib/animations';

// ============================================================================
// TYPES
// ============================================================================

export interface CardProps {
  /** Card content */
  children: React.ReactNode;
  /** Padding size (design token) */
  padding?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Shadow elevation */
  shadow?: 'none' | 'small' | 'medium' | 'large' | 'xl';
  /** Border style */
  border?: 'none' | 'subtle' | 'brand';
  /** Border radius */
  rounded?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  /** Background color (defaults to Telegram surface) */
  background?: 'telegram-surface' | 'telegram-background' | 'white' | 'transparent';
  /** Additional CSS classes */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
  /** HTML element type to render */
  as?: keyof JSX.IntrinsicElements;
  /** Click handler (makes card interactive) */
  onClick?: () => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Card component with design token integration
 * 
 * Uses two-layer color system:
 * - Background: Telegram surface color (adapts to user theme)
 * - Border: Optional brand primary color (consistent across themes)
 * 
 * @example
 * ```tsx
 * // Standard card
 * <Card padding="md" shadow="medium" rounded="lg">
 *   <h3>Card Title</h3>
 *   <p>Card content</p>
 * </Card>
 * 
 * // Interactive card with brand border
 * <Card 
 *   padding="lg" 
 *   shadow="medium" 
 *   border="brand"
 *   onClick={() => console.log('clicked')}
 * >
 *   Click me!
 * </Card>
 * 
 * // Flat card with no shadow
 * <Card padding="md" shadow="none" border="subtle">
 *   Flat card content
 * </Card>
 * ```
 */
export function Card({
  children,
  padding = 'md',
  shadow = 'medium',
  border = 'none',
  rounded = 'lg',
  background = 'telegram-surface',
  className = '',
  style,
  as: Component = 'div',
  onClick,
}: CardProps): React.ReactElement {
  // Build background class
  const bgClass = background === 'telegram-surface'
    ? 'bg-telegram-surface'
    : background === 'telegram-background'
    ? 'bg-telegram-background'
    : background === 'white'
    ? 'bg-white'
    : 'bg-transparent';

  // Build border class
  const borderClass = border === 'brand'
    ? 'border-2 border-brand-primary'
    : border === 'subtle'
    ? 'border border-neutral-200'
    : 'border-0';

  // Build interactive classes
  const interactiveClasses = onClick
    ? 'cursor-pointer hover:shadow-large'
    : '';

  // Build all classes
  const classes = [
    bgClass,
    `p-${padding}`,
    `shadow-${shadow}`,
    borderClass,
    `rounded-${rounded}`,
    interactiveClasses,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // Use motion component for interactive cards, regular component otherwise
  if (onClick && Component === 'div') {
    return (
      <motion.div
        className={classes}
        style={style}
        onClick={onClick}
        whileHover={hoverScale}
        whileTap={tapScale}
        transition={getAccessibleTransition(transitionFast)}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <Component className={classes} style={style} onClick={onClick}>
      {children}
    </Component>
  );
}

/**
 * CardHeader: Card section with title and optional actions
 */
export function CardHeader({
  title,
  subtitle,
  actions,
  className = '',
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}): React.ReactElement {
  return (
    <div className={`flex items-start justify-between mb-md ${className}`}>
      <div>
        {typeof title === 'string' ? (
          <h3 className="text-lg font-semibold text-telegram-text">{title}</h3>
        ) : (
          title
        )}
        {subtitle && (
          <p className="text-sm text-telegram-hint mt-xs">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-sm">{actions}</div>}
    </div>
  );
}

/**
 * CardBody: Card main content area
 */
export function CardBody({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}): React.ReactElement {
  return <div className={`text-telegram-text ${className}`}>{children}</div>;
}

/**
 * CardFooter: Card footer with actions or metadata
 */
export function CardFooter({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}): React.ReactElement {
  return <div className={`mt-md pt-md border-t border-neutral-200 ${className}`}>{children}</div>;
}

export default Card;


