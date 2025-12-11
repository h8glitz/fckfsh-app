/**
 * Skeleton Card Component
 * 
 * Loading skeleton for card-style content.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `neutralColors` from design tokens
 * ❌ NO hardcoded colors (#e0e0e0, bg-bg-active, etc.)
 * 
 * @see specs/008-app-state-caching/research.md - Skeleton Screens
 */

import React from 'react';
import { motion } from 'framer-motion';
import { neutralColors, borderRadius, spacing } from '@/shared/config/design-tokens';

interface SkeletonCardProps {
  /** Card width (default: 100%) */
  width?: string;
  
  /** Card height (default: auto) */
  height?: string;
  
  /** Border radius (default: design token lg) */
  borderRadius?: string;
  
  /** Custom className */
  className?: string;
}

/**
 * Skeleton Card
 * 
 * Animated placeholder for card content.
 * 
 * @example
 * ```tsx
 * <SkeletonCard width="300px" height="200px" />
 * ```
 */
export function SkeletonCard({
  width = '100%',
  height = 'auto',
  borderRadius: customRadius,
  className = '',
}: SkeletonCardProps) {
  return (
    <motion.div
      className={`skeleton-card ${className}`}
      style={{
        width,
        height: height === 'auto' ? undefined : height,
        backgroundColor: neutralColors[200], // ✅ Design token
        borderRadius: customRadius || borderRadius.lg, // ✅ Design token
        padding: spacing.md, // ✅ Design token
        minHeight: height === 'auto' ? '120px' : undefined,
      }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {/* Image placeholder */}
      <div
        style={{
          width: '100%',
          height: '60%',
          backgroundColor: neutralColors[300], // ✅ Design token
          borderRadius: borderRadius.md, // ✅ Design token
          marginBottom: spacing.sm, // ✅ Design token
        }}
      />
      
      {/* Text placeholder (title) */}
      <div
        style={{
          width: '80%',
          height: '16px',
          backgroundColor: neutralColors[300], // ✅ Design token
          borderRadius: borderRadius.sm, // ✅ Design token
          marginBottom: spacing.xs, // ✅ Design token
        }}
      />
      
      {/* Text placeholder (subtitle) */}
      <div
        style={{
          width: '60%',
          height: '14px',
          backgroundColor: neutralColors[300], // ✅ Design token
          borderRadius: borderRadius.sm, // ✅ Design token
        }}
      />
    </motion.div>
  );
}


 * Skeleton Card Component
 * 
 * Loading skeleton for card-style content.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `neutralColors` from design tokens
 * ❌ NO hardcoded colors (#e0e0e0, bg-bg-active, etc.)
 * 
 * @see specs/008-app-state-caching/research.md - Skeleton Screens
 */

import React from 'react';
import { motion } from 'framer-motion';
import { neutralColors, borderRadius, spacing } from '@/shared/config/design-tokens';

interface SkeletonCardProps {
  /** Card width (default: 100%) */
  width?: string;
  
  /** Card height (default: auto) */
  height?: string;
  
  /** Border radius (default: design token lg) */
  borderRadius?: string;
  
  /** Custom className */
  className?: string;
}

/**
 * Skeleton Card
 * 
 * Animated placeholder for card content.
 * 
 * @example
 * ```tsx
 * <SkeletonCard width="300px" height="200px" />
 * ```
 */
export function SkeletonCard({
  width = '100%',
  height = 'auto',
  borderRadius: customRadius,
  className = '',
}: SkeletonCardProps) {
  return (
    <motion.div
      className={`skeleton-card ${className}`}
      style={{
        width,
        height: height === 'auto' ? undefined : height,
        backgroundColor: neutralColors[200], // ✅ Design token
        borderRadius: customRadius || borderRadius.lg, // ✅ Design token
        padding: spacing.md, // ✅ Design token
        minHeight: height === 'auto' ? '120px' : undefined,
      }}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {/* Image placeholder */}
      <div
        style={{
          width: '100%',
          height: '60%',
          backgroundColor: neutralColors[300], // ✅ Design token
          borderRadius: borderRadius.md, // ✅ Design token
          marginBottom: spacing.sm, // ✅ Design token
        }}
      />
      
      {/* Text placeholder (title) */}
      <div
        style={{
          width: '80%',
          height: '16px',
          backgroundColor: neutralColors[300], // ✅ Design token
          borderRadius: borderRadius.sm, // ✅ Design token
          marginBottom: spacing.xs, // ✅ Design token
        }}
      />
      
      {/* Text placeholder (subtitle) */}
      <div
        style={{
          width: '60%',
          height: '14px',
          backgroundColor: neutralColors[300], // ✅ Design token
          borderRadius: borderRadius.sm, // ✅ Design token
        }}
      />
    </motion.div>
  );
}




























