/**
 * Animation Utilities: Framer Motion Spring Presets
 * 
 * This module provides iOS-like spring physics configurations and animation
 * utilities for use with Framer Motion. All configurations are based on the
 * motion tokens defined in design-tokens.ts.
 * 
 * @module animations
 * @see specs/007-responsive-design-system/data-model.md
 * @see https://www.framer.com/motion/
 */

import { motion as motionTokens } from '@/shared/config/design-tokens';
import type { Transition } from 'framer-motion';

// ============================================================================
// SPRING PRESETS
// ============================================================================

/**
 * Standard spring configuration
 * 
 * **Use for:**
 * - Modal open/close animations
 * - Drawer slide-ins
 * - General UI element transitions
 * 
 * **Characteristics:**
 * - Balanced feel (not too slow, not too bouncy)
 * - Stiffness: 300 (moderate responsiveness)
 * - Damping: 30 (minimal overshoot)
 * 
 * @example
 * ```tsx
 * <motion.div
 *   initial={{ opacity: 0, y: 20 }}
 *   animate={{ opacity: 1, y: 0 }}
 *   transition={springStandard}
 * >
 *   Modal Content
 * </motion.div>
 * ```
 */
export const springStandard: Transition = {
  ...motionTokens.spring,
};

/**
 * Gentle spring configuration
 * 
 * **Use for:**
 * - Large element animations (full-page overlays, large modals)
 * - Page transitions
 * - Hero section animations
 * 
 * **Characteristics:**
 * - Slower, more deliberate feel
 * - Stiffness: 200 (gentle responsiveness)
 * - Damping: 25 (smooth, no bounce)
 * 
 * @example
 * ```tsx
 * <motion.div
 *   initial={{ opacity: 0, scale: 0.95 }}
 *   animate={{ opacity: 1, scale: 1 }}
 *   transition={springGentle}
 * >
 *   Large Modal
 * </motion.div>
 * ```
 */
export const springGentle: Transition = {
  ...motionTokens.springGentle,
};

/**
 * Bouncy spring configuration
 * 
 * **Use for:**
 * - Playful interactions (like button, emoji reactions)
 * - Success animations
 * - Attention-grabbing elements
 * 
 * **Characteristics:**
 * - Fast and energetic
 * - Stiffness: 400 (high responsiveness)
 * - Damping: 20 (slight overshoot/bounce)
 * 
 * @example
 * ```tsx
 * <motion.button
 *   whileTap={{ scale: 0.95 }}
 *   whileHover={{ scale: 1.05 }}
 *   transition={springBouncy}
 * >
 *   Like Button
 * </motion.button>
 * ```
 */
export const springBouncy: Transition = {
  ...motionTokens.springBouncy,
};

// ============================================================================
// DURATION-BASED TRANSITIONS
// ============================================================================

/**
 * Instant transition (100ms)
 * 
 * **Use for:**
 * - Hover state changes
 * - Button press feedback
 * - Tooltip appearances
 * - Immediate UI feedback
 * 
 * @example
 * ```tsx
 * <motion.button
 *   whileHover={{ backgroundColor: '#FF3366' }}
 *   transition={transitionInstant}
 * >
 *   Hover Me
 * </motion.button>
 * ```
 */
export const transitionInstant: Transition = {
  duration: motionTokens.instant / 1000, // Convert ms to seconds
  ease: [0.4, 0, 0.2, 1], // easeInOut
};

/**
 * Fast transition (200ms)
 * 
 * **Use for:**
 * - Tooltip open/close
 * - Dropdown menus
 * - Small element transitions
 * 
 * @example
 * ```tsx
 * <motion.div
 *   initial={{ opacity: 0 }}
 *   animate={{ opacity: 1 }}
 *   transition={transitionFast}
 * >
 *   Tooltip
 * </motion.div>
 * ```
 */
export const transitionFast: Transition = {
  duration: motionTokens.fast / 1000,
  ease: [0.4, 0, 0.2, 1],
};

/**
 * Normal transition (300ms)
 * 
 * **Use for:**
 * - Modal open/close (with spring)
 * - Card flips
 * - Standard UI animations
 * 
 * @example
 * ```tsx
 * <motion.div
 *   initial={{ opacity: 0, y: 20 }}
 *   animate={{ opacity: 1, y: 0 }}
 *   transition={transitionNormal}
 * >
 *   Content
 * </motion.div>
 * ```
 */
export const transitionNormal: Transition = {
  duration: motionTokens.normal / 1000,
  ease: [0.4, 0, 0.2, 1],
};

/**
 * Slow transition (500ms)
 * 
 * **Use for:**
 * - Page transitions
 * - Large layout changes
 * - Deliberate, noticeable animations
 * 
 * @example
 * ```tsx
 * <motion.div
 *   initial={{ opacity: 0 }}
 *   animate={{ opacity: 1 }}
 *   exit={{ opacity: 0 }}
 *   transition={transitionSlow}
 * >
 *   Page Content
 * </motion.div>
 * ```
 */
export const transitionSlow: Transition = {
  duration: motionTokens.slow / 1000,
  ease: [0.4, 0, 0.2, 1],
};

// ============================================================================
// ACCESSIBILITY: REDUCED MOTION SUPPORT
// ============================================================================

/**
 * Checks if user prefers reduced motion
 * 
 * **Use for:**
 * - Respecting user accessibility preferences
 * - Disabling animations for users with vestibular disorders
 * 
 * @returns {boolean} True if user prefers reduced motion
 * 
 * @example
 * ```tsx
 * const shouldAnimate = !prefersReducedMotion();
 * 
 * <motion.div
 *   animate={shouldAnimate ? { opacity: 1 } : {}}
 *   transition={shouldAnimate ? springStandard : { duration: 0 }}
 * >
 *   Content
 * </motion.div>
 * ```
 */
export const prefersReducedMotion = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches;
};

/**
 * Gets transition config respecting reduced motion preference
 * 
 * **Use for:**
 * - Automatically respecting accessibility preferences
 * - Disabling animations when user prefers reduced motion
 * 
 * @param {Transition} transition - The transition configuration to use
 * @returns {Transition} Transition with instant duration if reduced motion preferred
 * 
 * @example
 * ```tsx
 * <motion.div
 *   initial={{ opacity: 0, y: 20 }}
 *   animate={{ opacity: 1, y: 0 }}
 *   transition={getAccessibleTransition(springStandard)}
 * >
 *   Content
 * </motion.div>
 * ```
 */
export const getAccessibleTransition = (transition: Transition): Transition => {
  if (prefersReducedMotion()) {
    return { duration: 0 };
  }
  return transition;
};

// ============================================================================
// COMMON ANIMATION VARIANTS
// ============================================================================

/**
 * Fade in/out animation variants
 * 
 * **Use for:**
 * - Simple content reveals
 * - Tooltip/popover animations
 * - Loading states
 * 
 * @example
 * ```tsx
 * <motion.div
 *   variants={fadeVariants}
 *   initial="hidden"
 *   animate="visible"
 *   exit="hidden"
 * >
 *   Content
 * </motion.div>
 * ```
 */
export const fadeVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

/**
 * Slide up animation variants
 * 
 * **Use for:**
 * - Modal enter animations
 * - Bottom sheets
 * - Toast notifications
 * 
 * @example
 * ```tsx
 * <motion.div
 *   variants={slideUpVariants}
 *   initial="hidden"
 *   animate="visible"
 *   exit="hidden"
 *   transition={springStandard}
 * >
 *   Modal Content
 * </motion.div>
 * ```
 */
export const slideUpVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Slide down animation variants
 * 
 * **Use for:**
 * - Dropdown menus
 * - Accordion content
 * - Collapsible sections
 * 
 * @example
 * ```tsx
 * <motion.div
 *   variants={slideDownVariants}
 *   initial="hidden"
 *   animate="visible"
 *   exit="hidden"
 *   transition={springStandard}
 * >
 *   Dropdown Content
 * </motion.div>
 * ```
 */
export const slideDownVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0 },
};

/**
 * Scale animation variants
 * 
 * **Use for:**
 * - Modal open/close
 * - Image zoom
 * - Button press feedback
 * 
 * @example
 * ```tsx
 * <motion.div
 *   variants={scaleVariants}
 *   initial="hidden"
 *   animate="visible"
 *   exit="hidden"
 *   transition={springStandard}
 * >
 *   Modal
 * </motion.div>
 * ```
 */
export const scaleVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
};

/**
 * Slide from left animation variants
 * 
 * **Use for:**
 * - Side drawer/panel
 * - Navigation menu
 * - Previous page transitions
 * 
 * @example
 * ```tsx
 * <motion.div
 *   variants={slideFromLeftVariants}
 *   initial="hidden"
 *   animate="visible"
 *   exit="hidden"
 *   transition={springGentle}
 * >
 *   Drawer Content
 * </motion.div>
 * ```
 */
export const slideFromLeftVariants = {
  hidden: { opacity: 0, x: -100 },
  visible: { opacity: 1, x: 0 },
};

/**
 * Slide from right animation variants
 * 
 * **Use for:**
 * - Side drawer/panel
 * - Navigation menu
 * - Next page transitions
 * 
 * @example
 * ```tsx
 * <motion.div
 *   variants={slideFromRightVariants}
 *   initial="hidden"
 *   animate="visible"
 *   exit="hidden"
 *   transition={springGentle}
 * >
 *   Drawer Content
 * </motion.div>
 * ```
 */
export const slideFromRightVariants = {
  hidden: { opacity: 0, x: 100 },
  visible: { opacity: 1, x: 0 },
};

// ============================================================================
// HOVER/TAP ANIMATIONS
// ============================================================================

/**
 * Button hover animation
 * 
 * **Use for:**
 * - Interactive buttons
 * - Clickable cards
 * - Links with feedback
 * 
 * **Note:** Uses scale 1.02 for subtle lift effect
 * 
 * @example
 * ```tsx
 * <motion.button
 *   whileHover={hoverScale}
 *   whileTap={tapScale}
 *   transition={transitionInstant}
 * >
 *   Click Me
 * </motion.button>
 * ```
 */
export const hoverScale = { scale: 1.02 };

/**
 * Button tap animation
 * 
 * **Use for:**
 * - Button press feedback
 * - Touch interactions
 * - Active state indication
 * 
 * **Note:** Uses scale 0.98 for press-down effect
 * 
 * @example
 * ```tsx
 * <motion.button
 *   whileHover={hoverScale}
 *   whileTap={tapScale}
 *   transition={transitionInstant}
 * >
 *   Click Me
 * </motion.button>
 * ```
 */
export const tapScale = { scale: 0.98 };

/**
 * Large hover scale
 * 
 * **Use for:**
 * - Image zoom on hover
 * - Card lift on hover
 * - Prominent interactive elements
 * 
 * **Note:** Uses scale 1.05 for noticeable effect
 * 
 * @example
 * ```tsx
 * <motion.div
 *   whileHover={hoverScaleLarge}
 *   transition={springBouncy}
 * >
 *   Card Content
 * </motion.div>
 * ```
 */
export const hoverScaleLarge = { scale: 1.05 };

// ============================================================================
// PERFORMANCE NOTES
// ============================================================================

/**
 * Animation Performance Best Practices:
 * 
 * 1. **GPU-Accelerated Properties Only:**
 *    - Use: `transform`, `opacity`, `filter`
 *    - Avoid: `width`, `height`, `top`, `left`, `margin`, `padding`
 * 
 * 2. **Layout Animations:**
 *    - Use Framer Motion's `layout` prop for layout changes
 *    - This uses FLIP technique for smooth animations
 * 
 * 3. **Reduced Motion:**
 *    - Always respect `prefers-reduced-motion`
 *    - Use `getAccessibleTransition()` helper
 * 
 * 4. **Mobile Performance:**
 *    - Test on low-end Android devices
 *    - Reduce spring stiffness if jank detected
 *    - Consider using `transitionFast` instead of springs on mobile
 * 
 * 5. **Batch Animations:**
 *    - Animate multiple properties together
 *    - Avoid sequential animations when possible
 * 
 * @example Good (GPU-accelerated):
 * ```tsx
 * <motion.div
 *   animate={{ opacity: 1, scale: 1, y: 0 }}
 *   transition={springStandard}
 * />
 * ```
 * 
 * @example Bad (triggers layout reflow):
 * ```tsx
 * <motion.div
 *   animate={{ opacity: 1, width: '100%', marginTop: 20 }}
 *   transition={springStandard}
 * />
 * ```
 */

// ============================================================================
// EXPORTS
// ============================================================================

/**
 * Re-export motion tokens for convenience
 */
export { motionTokens };

/**
 * All animation presets and utilities
 */
export const animations = {
  // Spring presets
  springStandard,
  springGentle,
  springBouncy,
  
  // Duration-based transitions
  transitionInstant,
  transitionFast,
  transitionNormal,
  transitionSlow,
  
  // Accessibility
  prefersReducedMotion,
  getAccessibleTransition,
  
  // Common variants
  fadeVariants,
  slideUpVariants,
  slideDownVariants,
  scaleVariants,
  slideFromLeftVariants,
  slideFromRightVariants,
  
  // Hover/tap
  hoverScale,
  tapScale,
  hoverScaleLarge,
} as const;










