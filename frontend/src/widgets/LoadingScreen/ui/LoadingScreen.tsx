/**
 * Loading Screen Widget
 * 
 * Full-screen loading overlay with progress bar.
 * Shown during initial app load.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `telegramColors`, `brandColors` from design tokens
 * ❌ NO hardcoded colors
 * 
 * @see specs/008-app-state-caching/plan.md - Loading Screen
 */

import React from 'react';
import { motion } from 'framer-motion';
import { telegramColors, brandColors, spacing, borderRadius } from '@/shared/config/design-tokens';

interface LoadingScreenProps {
  /** Loading progress (0-100) */
  progress: number;
  
  /** Optional loading message */
  message?: string;
}

/**
 * Loading Screen Component
 * 
 * Displays full-screen loading with animated progress bar.
 * 
 * @example
 * ```tsx
 * <LoadingScreen progress={45} message="Loading data..." />
 * ```
 */
export function LoadingScreen({ progress, message = 'Loading...' }: LoadingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: telegramColors.bg, // ✅ Design token
        zIndex: 9999,
      }}
    >
      {/* Loading message */}
      <div
        style={{
          fontSize: '18px',
          fontWeight: 500,
          color: telegramColors.text, // ✅ Design token
          marginBottom: spacing.lg, // ✅ Design token
        }}
      >
        {message}
      </div>

      {/* Progress bar container */}
      <div
        style={{
          width: '80%',
          maxWidth: '400px',
          height: '8px',
          backgroundColor: telegramColors.sectionBg, // ✅ Design token
          borderRadius: borderRadius.full, // ✅ Design token
          overflow: 'hidden',
        }}
      >
        {/* Progress bar fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{
            type: 'spring',
            stiffness: 100,
            damping: 15,
          }}
          style={{
            height: '100%',
            backgroundColor: brandColors.primary, // ✅ Design token
            borderRadius: borderRadius.full, // ✅ Design token
          }}
        />
      </div>

      {/* Progress percentage */}
      <div
        style={{
          fontSize: '14px',
          color: telegramColors.textSecondary, // ✅ Design token
          marginTop: spacing.sm, // ✅ Design token
        }}
      >
        {Math.round(progress)}%
      </div>
    </motion.div>
  );
}


 * Loading Screen Widget
 * 
 * Full-screen loading overlay with progress bar.
 * Shown during initial app load.
 * 
 * **DESIGN TOKEN COMPLIANCE**:
 * ✅ Uses `telegramColors`, `brandColors` from design tokens
 * ❌ NO hardcoded colors
 * 
 * @see specs/008-app-state-caching/plan.md - Loading Screen
 */

import React from 'react';
import { motion } from 'framer-motion';
import { telegramColors, brandColors, spacing, borderRadius } from '@/shared/config/design-tokens';

interface LoadingScreenProps {
  /** Loading progress (0-100) */
  progress: number;
  
  /** Optional loading message */
  message?: string;
}

/**
 * Loading Screen Component
 * 
 * Displays full-screen loading with animated progress bar.
 * 
 * @example
 * ```tsx
 * <LoadingScreen progress={45} message="Loading data..." />
 * ```
 */
export function LoadingScreen({ progress, message = 'Loading...' }: LoadingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: telegramColors.bg, // ✅ Design token
        zIndex: 9999,
      }}
    >
      {/* Loading message */}
      <div
        style={{
          fontSize: '18px',
          fontWeight: 500,
          color: telegramColors.text, // ✅ Design token
          marginBottom: spacing.lg, // ✅ Design token
        }}
      >
        {message}
      </div>

      {/* Progress bar container */}
      <div
        style={{
          width: '80%',
          maxWidth: '400px',
          height: '8px',
          backgroundColor: telegramColors.sectionBg, // ✅ Design token
          borderRadius: borderRadius.full, // ✅ Design token
          overflow: 'hidden',
        }}
      >
        {/* Progress bar fill */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{
            type: 'spring',
            stiffness: 100,
            damping: 15,
          }}
          style={{
            height: '100%',
            backgroundColor: brandColors.primary, // ✅ Design token
            borderRadius: borderRadius.full, // ✅ Design token
          }}
        />
      </div>

      {/* Progress percentage */}
      <div
        style={{
          fontSize: '14px',
          color: telegramColors.textSecondary, // ✅ Design token
          marginTop: spacing.sm, // ✅ Design token
        }}
      >
        {Math.round(progress)}%
      </div>
    </motion.div>
  );
}




























