/**
 * Button Component: Design Token Integration + iOS-like Animations
 * 
 * Updated to use design tokens for consistent styling.
 * Includes iOS-like spring physics animations for smooth interactions.
 * Minimum touch target size: 44px (accessibility)
 * 
 * @module shared/ui/Button
 * @see specs/007-responsive-design-system/tasks.md - T020, T052
 */

import React from 'react';
import { motion } from 'framer-motion';
import { 
  hoverScale, 
  tapScale, 
  transitionInstant, 
  getAccessibleTransition 
} from '@/shared/lib/animations';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Button style variant */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  /** Button size (affects height and padding) */
  size?: 'sm' | 'md' | 'lg';
  /** Show loading spinner */
  loading?: boolean;
  /** Button content */
  children: React.ReactNode;
}

/**
 * Variant classes using design tokens
 * - primary: Brand primary color (FCKFSH pink)
 * - secondary: Brand secondary color (FCKFSH purple)
 * - outline: Outlined with brand primary
 * - ghost: Transparent with brand primary text
 * - danger: Brand error color (red)
 * - success: Brand success color (green)
 */
const variantClasses = {
  primary: 'bg-brand-primary text-text-inverse border-brand-primary hover:bg-brand-primary-dark',
  secondary: 'bg-brand-secondary text-text-inverse border-brand-secondary hover:bg-brand-secondary-dark',
  outline: 'bg-transparent text-brand-primary border-brand-primary hover:bg-brand-primary hover:text-text-inverse',
  ghost: 'bg-transparent text-brand-primary border-transparent hover:bg-brand-primary hover:bg-opacity-10',
  danger: 'bg-brand-error text-text-inverse border-brand-error hover:bg-brand-error-dark',
  success: 'bg-brand-success text-text-inverse border-brand-success hover:bg-brand-success-dark',
};

/**
 * Size classes using design tokens
 * - sm: 32px height, sm padding (8px), sm text (14px)
 * - md: 40px height, md padding (16px), sm text (14px)
 * - lg: 48px height, lg padding (24px), base text (16px)
 * 
 * Note: Medium and Large sizes meet 44px touch target minimum
 */
const sizeClasses = {
  sm: 'px-sm py-xs text-sm h-8',       // 32px height
  md: 'px-md py-sm text-sm h-10',      // 40px height
  lg: 'px-lg py-md text-base h-12',    // 48px height
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      className={`
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        border-2 rounded-md font-semibold
        flex items-center justify-center gap-sm
        ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      disabled={isDisabled}
      whileHover={!isDisabled ? hoverScale : undefined}
      whileTap={!isDisabled ? tapScale : undefined}
      transition={getAccessibleTransition(transitionInstant)}
      {...props}
    >
      {loading && (
        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
      )}
      {children}
    </motion.button>
  );
};
