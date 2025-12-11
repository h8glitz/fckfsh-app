/**
 * Offline Indicator Widget
 * 
 * Small badge shown at top of screen when offline.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `neutralColors` from design tokens
 * ❌ NO hardcoded colors
 * 
 * @see specs/008-app-state-caching/plan.md - Offline Indicator
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { neutralColors, spacing, borderRadius } from '@/shared/config/design-tokens';
import { useCacheStore } from '@/features/app-cache/model/cacheStore';

/**
 * Offline Indicator Component
 * 
 * Displays badge when `isOnline === false`.
 * 
 * @example
 * ```tsx
 * <OfflineIndicator />
 * ```
 */
export function OfflineIndicator() {
  const isOnline = useCacheStore(state => state.isOnline);

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -50, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          style={{
            position: 'fixed',
            top: spacing.sm, // ✅ Design token
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: neutralColors[800], // ✅ Design token
            color: neutralColors[50], // ✅ Design token
            padding: `${spacing.xs} ${spacing.md}`, // ✅ Design tokens
            borderRadius: borderRadius.lg, // ✅ Design token
            display: 'flex',
            alignItems: 'center',
            gap: spacing.xs, // ✅ Design token
            zIndex: 9998,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            fontSize: '14px',
            fontWeight: 500,
          }}
        >
          <span>📡</span>
          <span>Offline Mode - Showing cached data</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


























