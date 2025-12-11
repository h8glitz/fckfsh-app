import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ModalProps } from '../model/types';
import { 
  springStandard, 
  fadeVariants, 
  scaleVariants, 
  getAccessibleTransition 
} from '@/shared/lib/animations';

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  className = '',
  closeOnOverlay = true,
  showCloseButton = true,
  size = 'medium',
}) => {
  const sizeClasses = {
    small: 'max-w-sm',
    medium: 'max-w-lg',
    large: 'max-w-2xl',
    fullscreen: 'max-w-full h-full',
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          onClick={closeOnOverlay ? onClose : undefined}
        >
          {/* Animated overlay */}
          <motion.div
            className="absolute inset-0 bg-bg-primary bg-opacity-50"
            variants={fadeVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={getAccessibleTransition(springStandard)}
          />
          
          {/* Animated modal content */}
          <motion.div
            className={`relative bg-bg-surface rounded-lg shadow-xl ${sizeClasses[size]} ${className}`}
            onClick={(e) => e.stopPropagation()}
            variants={scaleVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={getAccessibleTransition(springStandard)}
          >
            {(title || showCloseButton) && (
              <div className="flex items-center justify-between p-4 border-b">
                {title && <h3 className="text-lg font-semibold">{title}</h3>}
                {showCloseButton && (
                  <button onClick={onClose} className="text-text-muted hover:text-text-subtle">
                    ✕
                  </button>
                )}
              </div>
            )}
            <div className="p-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
