/**
 * Label Component: Form Labels with Consistent Sizing
 * 
 * Provides accessible form labels with design token integration.
 * Supports required indicators and helper text.
 * 
 * @module shared/ui/Typography/Label
 * @see specs/007-responsive-design-system/data-model.md - Typography Tokens
 */

import React from 'react';

// ============================================================================
// TYPES
// ============================================================================

export interface LabelProps {
  /** Label text */
  children: React.ReactNode;
  /** Associated input ID (for accessibility) */
  htmlFor?: string;
  /** Mark field as required */
  required?: boolean;
  /** Label size */
  size?: 'xs' | 'sm' | 'base';
  /** Font weight */
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  /** Text color */
  color?: string;
  /** Helper text below label */
  helperText?: string;
  /** Error text (overrides helperText if present) */
  errorText?: string;
  /** Margin bottom spacing */
  marginBottom?: 'xs' | 'sm' | 'md';
  /** Additional CSS classes */
  className?: string;
  /** Additional inline styles */
  style?: React.CSSProperties;
}

// ============================================================================
// COMPONENT
// ============================================================================

/**
 * Label component for form fields
 * 
 * Automatically handles:
 * - Required field indicators (*)
 * - Helper text (gray, small)
 * - Error text (red, small, overrides helper)
 * - Proper spacing
 * 
 * @example
 * ```tsx
 * // Basic label
 * <Label htmlFor="email">Email Address</Label>
 * <input id="email" type="email" />
 * 
 * // Required field with helper text
 * <Label htmlFor="password" required helperText="Must be at least 8 characters">
 *   Password
 * </Label>
 * <input id="password" type="password" />
 * 
 * // Error state
 * <Label htmlFor="email" errorText="Email is required">
 *   Email Address
 * </Label>
 * <input id="email" type="email" className="border-error" />
 * ```
 */
export function Label({
  children,
  htmlFor,
  required = false,
  size = 'sm',
  weight = 'medium',
  color = 'text-telegram-text',
  helperText,
  errorText,
  marginBottom = 'xs',
  className = '',
  style,
}: LabelProps): React.ReactElement {
  // Build label classes
  const labelClasses = [
    'block',
    `text-${size}`,
    `font-${weight}`,
    color,
    marginBottom && `mb-${marginBottom}`,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  // Helper/error text classes
  const hasHelperOrError = helperText || errorText;
  const helperClasses = errorText
    ? 'text-xs text-brand-error mt-xs'
    : 'text-xs text-telegram-hint mt-xs';

  return (
    <div>
      <label htmlFor={htmlFor} className={labelClasses} style={style}>
        {children}
        {required && <span className="text-brand-error ml-xs">*</span>}
      </label>
      {hasHelperOrError && (
        <span className={helperClasses}>
          {errorText || helperText}
        </span>
      )}
    </div>
  );
}

/**
 * FormLabel: Alias for Label (semantic naming)
 */
export function FormLabel(props: LabelProps): React.ReactElement {
  return <Label {...props} />;
}

export default Label;


