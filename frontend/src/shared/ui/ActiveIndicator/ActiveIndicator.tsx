import React, { useRef, useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, PanInfo } from 'framer-motion';

export interface ActiveIndicatorProps {
  activeIndex: number;
  itemPositions: { x: number; width: number }[];
  onIndexChange?: (index: number) => void;
}

/**
 * Draggable active indicator для TabBar в стиле Telegram
 * - Spring анимация (damping: 14, stiffness: 180)
 * - Магнитное притяжение к центрам вкладок
 * - Liquid glass эффект с усилением при drag
 * - Long-press активация
 * - Деформация формы при движении
 * - Haptic feedback
 */
export const ActiveIndicator: React.FC<ActiveIndicatorProps> = ({
  activeIndex,
  itemPositions,
  onIndexChange,
}) => {
  const x = useMotionValue(0);
  const width = useMotionValue(80);
  const [isDragMode, setIsDragMode] = useState(false);
  
  // Spring конфигурация как в Telegram
  const springConfig = {
    damping: 14,
    stiffness: 180,
    mass: 0.5,
  };
  
  const springX = useSpring(x, springConfig);
  const springWidth = useSpring(width, springConfig);
  
  // Анимация scale при drag mode
  const scale = useMotionValue(1);
  const springScale = useSpring(scale, { damping: 12, stiffness: 200 });
  
  // Деформация формы при движении (scaleX/scaleY)
  const scaleX = useMotionValue(1);
  const scaleY = useMotionValue(1);
  const springScaleX = useSpring(scaleX, { damping: 15, stiffness: 250 });
  const springScaleY = useSpring(scaleY, { damping: 15, stiffness: 250 });
  
  const dragStartIndex = useRef(activeIndex);
  const isDragging = useRef(false);
  const longPressTimer = useRef<number | null>(null);

  // Haptic feedback (если доступен)
  const triggerHaptic = (style: 'light' | 'medium' | 'heavy' = 'medium') => {
    if ('vibrate' in navigator) {
      // Для web - простая вибрация
      const duration = style === 'light' ? 10 : style === 'medium' ? 20 : 30;
      navigator.vibrate(duration);
    }
    
    // Для iOS через Telegram WebApp API (если есть)
    try {
      const tg = (window as any).Telegram?.WebApp;
      if (tg?.HapticFeedback?.impactOccurred) {
        tg.HapticFeedback.impactOccurred(style);
      }
    } catch (e) {
      // Haptic не поддерживается
    }
  };

  // Обновляем позицию кружка при смене активной вкладки
  useEffect(() => {
    if (!isDragging.current && itemPositions[activeIndex]) {
      const targetPos = itemPositions[activeIndex];
      // Вычисляем left позицию: центр вкладки - половина ширины кружка
      const leftPosition = targetPos.x - targetPos.width / 2;
      x.set(leftPosition);
      width.set(targetPos.width);
    }
  }, [activeIndex, itemPositions, x, width]);

  // Cleanup long-press timer
  useEffect(() => {
    return () => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
      }
    };
  }, []);

  // Находим ближайшую вкладку к текущей позиции (left + width/2 = центр кружка)
  const findNearestIndex = (currentLeftX: number, currentWidth: number): number => {
    let nearestIndex = activeIndex;
    let minDistance = Infinity;
    
    // Центр текущего кружка
    const currentCenterX = currentLeftX + currentWidth / 2;

    itemPositions.forEach((pos, index) => {
      // Расстояние от центра кружка до центра вкладки
      const distance = Math.abs(currentCenterX - pos.x);
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    });

    return nearestIndex;
  };

  // Активация drag mode через long-press или touch
  const activateDragMode = () => {
    if (!isDragMode) {
      setIsDragMode(true);
      
      // Haptic feedback при активации
      triggerHaptic('medium');
      
      // Увеличиваем scale (1 → 1.08)
      scale.set(1.08);
    }
  };

  // Деактивация drag mode
  const deactivateDragMode = () => {
    if (isDragMode) {
      setIsDragMode(false);
      
      // Возвращаем scale (1.08 → 1)
      scale.set(1);
      
      // Возвращаем деформацию к нормальной форме
      scaleX.set(1);
      scaleY.set(1);
    }
  };

  const handleDragStart = () => {
    isDragging.current = true;
    dragStartIndex.current = activeIndex;
    activateDragMode();
  };

  const handleDrag = (_: any, info: PanInfo) => {
    const currentX = x.get() + info.delta.x;
    
    // Ограничиваем движение границами панели
    const firstPos = itemPositions[0];
    const lastPos = itemPositions[itemPositions.length - 1];
    
    if (!firstPos || !lastPos) return;
    
    const minX = firstPos.x - firstPos.width / 2;
    const maxX = lastPos.x - lastPos.width / 2;
    
    const clampedX = Math.max(minX, Math.min(maxX, currentX));
    x.set(clampedX);
    
    // Деформация формы при движении
    const velocity = Math.abs(info.velocity.x);
    if (velocity > 100) {
      // Растягиваем по оси движения
      const deformFactor = Math.min(velocity / 2000, 0.15); // Макс 0.15
      
      if (info.velocity.x > 0) {
        // Движение вправо
        scaleX.set(1 + deformFactor);
        scaleY.set(1 - deformFactor * 0.5);
      } else {
        // Движение влево
        scaleX.set(1 + deformFactor);
        scaleY.set(1 - deformFactor * 0.5);
      }
    } else {
      // Возвращаем к нормальной форме если движения нет
      scaleX.set(1);
      scaleY.set(1);
    }
  };

  const handleDragEnd = () => {
    isDragging.current = false;
    const currentX = x.get();
    const currentWidth = width.get();
    const nearestIndex = findNearestIndex(currentX, currentWidth);

    // Легкий haptic при отпускании
    triggerHaptic('light');

    // Переключаем вкладку только если перетащили к другой
    if (nearestIndex !== dragStartIndex.current && onIndexChange) {
      onIndexChange(nearestIndex);
    }

    // Анимируем к ближайшей позиции
    if (itemPositions[nearestIndex]) {
      const targetPos = itemPositions[nearestIndex];
      const leftPosition = targetPos.x - targetPos.width / 2;
      x.set(leftPosition);
      width.set(targetPos.width);
    }

    // Деактивируем drag mode
    deactivateDragMode();
  };

  // Long-press handlers для активации drag mode
  const handlePointerDown = () => {
    longPressTimer.current = setTimeout(() => {
      activateDragMode();
    }, 200); // 200ms для long-press
  };

  const handlePointerUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  return (
    <motion.div
      drag="x"
      dragElastic={0.1}
      dragMomentum={false}
      dragConstraints={{ left: 0, right: 0 }}
      onDragStart={handleDragStart}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        x: springX,
        width: springWidth,
        scale: springScale,
        position: 'absolute',
        height: '60px',
        top: '10px',
        left: 0,
        zIndex: 5,
        touchAction: 'none',
      }}
      className="cursor-grab active:cursor-grabbing"
    >
      {/* Liquid glass кружок с усилением в drag mode */}
      <motion.div
        className="w-full h-full rounded-[30px] pointer-events-none transition-all duration-200"
        style={{
          scaleX: springScaleX,
          scaleY: springScaleY,
          backgroundColor: isDragMode 
            ? 'rgba(205, 205, 205, 0.7)' // Ярче в drag mode
            : 'rgba(205, 205, 205, 0.5)',
          backdropFilter: isDragMode 
            ? 'blur(15px)' // Сильнее blur в drag mode
            : 'blur(10px)',
          WebkitBackdropFilter: isDragMode 
            ? 'blur(15px)' 
            : 'blur(10px)',
          boxShadow: isDragMode
            ? 'inset 0 2px 4px rgba(255, 255, 255, 0.5), 0 4px 12px rgba(0, 0, 0, 0.15)' // Усиленная тень
            : 'inset 0 1px 2px rgba(255, 255, 255, 0.3)',
        }}
      />
    </motion.div>
  );
};

