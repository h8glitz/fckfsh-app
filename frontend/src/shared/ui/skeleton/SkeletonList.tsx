/**
 * Skeleton List Component
 * 
 * Renders a list of skeleton cards.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `spacing` from design tokens
 * ❌ NO inline spacing values (margin: '10px')
 * 
 * @see specs/008-app-state-caching/research.md - Skeleton Screens
 */

import React from 'react';
import { SkeletonCard } from './SkeletonCard';
import { spacing } from '@/shared/config/design-tokens';

interface SkeletonListProps {
  /** Number of skeleton items to render */
  count: number;
  
  /** Height of each item (default: auto) */
  itemHeight?: number;
  
  /** Custom className */
  className?: string;
}

/**
 * Skeleton List
 * 
 * Displays multiple skeleton cards vertically.
 * 
 * @example
 * ```tsx
 * <SkeletonList count={5} itemHeight={120} />
 * ```
 */
export function SkeletonList({ count, itemHeight, className = '' }: SkeletonListProps) {
  return (
    <div className={`skeleton-list ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          style={{
            marginBottom: spacing.md, // ✅ Design token (NO inline '10px')
          }}
        >
          <SkeletonCard
            height={itemHeight ? `${itemHeight}px` : 'auto'}
          />
        </div>
      ))}
    </div>
  );
}


 * Skeleton List Component
 * 
 * Renders a list of skeleton cards.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `spacing` from design tokens
 * ❌ NO inline spacing values (margin: '10px')
 * 
 * @see specs/008-app-state-caching/research.md - Skeleton Screens
 */

import React from 'react';
import { SkeletonCard } from './SkeletonCard';
import { spacing } from '@/shared/config/design-tokens';

interface SkeletonListProps {
  /** Number of skeleton items to render */
  count: number;
  
  /** Height of each item (default: auto) */
  itemHeight?: number;
  
  /** Custom className */
  className?: string;
}

/**
 * Skeleton List
 * 
 * Displays multiple skeleton cards vertically.
 * 
 * @example
 * ```tsx
 * <SkeletonList count={5} itemHeight={120} />
 * ```
 */
export function SkeletonList({ count, itemHeight, className = '' }: SkeletonListProps) {
  return (
    <div className={`skeleton-list ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          style={{
            marginBottom: spacing.md, // ✅ Design token (NO inline '10px')
          }}
        >
          <SkeletonCard
            height={itemHeight ? `${itemHeight}px` : 'auto'}
          />
        </div>
      ))}
    </div>
  );
}




























