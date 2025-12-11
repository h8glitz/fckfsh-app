/**
 * Skeleton Avatar Component
 * 
 * Circular loading skeleton for avatar images.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `neutralColors` from design tokens
 * ❌ NO hardcoded colors
 * 
 * @see specs/008-app-state-caching/research.md - Skeleton Screens
 */

import React from 'react';
import { motion } from 'framer-motion';
import { neutralColors } from '@/shared/config/design-tokens';

interface SkeletonAvatarProps {
  /** Avatar size (sm: 32px, md: 48px, lg: 64px) */
  size?: 'sm' | 'md' | 'lg';
  
  /** Custom className */
  className?: string;
}

/**
 * Skeleton Avatar
 * 
 * Animated circular placeholder for avatar images.
 * 
 * @example
 * ```tsx
 * <SkeletonAvatar size="lg" />
 * ```
 */
export function SkeletonAvatar({ size = 'md', className = '' }: SkeletonAvatarProps) {
  const sizeMap = {
    sm: 32,
    md: 48,
    lg: 64,
  };

  const pixelSize = sizeMap[size];

  return (
    <motion.div
      className={`skeleton-avatar ${className}`}
      style={{
        width: `${pixelSize}px`,
        height: `${pixelSize}px`,
        borderRadius: '50%', // Circular
        backgroundColor: neutralColors[200], // ✅ Design token
      }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}


 * Skeleton Avatar Component
 * 
 * Circular loading skeleton for avatar images.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `neutralColors` from design tokens
 * ❌ NO hardcoded colors
 * 
 * @see specs/008-app-state-caching/research.md - Skeleton Screens
 */

import React from 'react';
import { motion } from 'framer-motion';
import { neutralColors } from '@/shared/config/design-tokens';

interface SkeletonAvatarProps {
  /** Avatar size (sm: 32px, md: 48px, lg: 64px) */
  size?: 'sm' | 'md' | 'lg';
  
  /** Custom className */
  className?: string;
}

/**
 * Skeleton Avatar
 * 
 * Animated circular placeholder for avatar images.
 * 
 * @example
 * ```tsx
 * <SkeletonAvatar size="lg" />
 * ```
 */
export function SkeletonAvatar({ size = 'md', className = '' }: SkeletonAvatarProps) {
  const sizeMap = {
    sm: 32,
    md: 48,
    lg: 64,
  };

  const pixelSize = sizeMap[size];

  return (
    <motion.div
      className={`skeleton-avatar ${className}`}
      style={{
        width: `${pixelSize}px`,
        height: `${pixelSize}px`,
        borderRadius: '50%', // Circular
        backgroundColor: neutralColors[200], // ✅ Design token
      }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  );
}




























