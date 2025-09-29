/**
 * Утилиты для игровых компонентов
 */

/**
 * Генерация случайного целого числа от 0 до n-1
 */
export const getRandomInt = (n: number): number => {
  return Math.floor(Math.random() * n);
};

/**
 * Перемешивание массива
 */
export const shuffleArray = <T>(arr: T[]): T[] => {
  const array = [...arr];
  for (let i = array.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

/**
 * Вибрация для Telegram Mini App или браузера
 */
export const triggerHapticFeedback = (type: 'light' | 'medium' | 'heavy' | 'error' = 'light') => {
  // Telegram Mini App haptic feedback
  const telegram = (window as any).Telegram;
  if (telegram?.WebApp?.HapticFeedback) {
    switch (type) {
      case 'light':
        telegram.WebApp.HapticFeedback.impactOccurred('light');
        break;
      case 'medium':
        telegram.WebApp.HapticFeedback.impactOccurred('medium');
        break;
      case 'heavy':
        telegram.WebApp.HapticFeedback.impactOccurred('heavy');
        break;
      case 'error':
        telegram.WebApp.HapticFeedback.notificationOccurred('error');
        break;
    }
  }
  // Browser vibration API
  else if (navigator.vibrate) {
    switch (type) {
      case 'light':
        navigator.vibrate(50);
        break;
      case 'medium':
        navigator.vibrate(100);
        break;
      case 'heavy':
        navigator.vibrate([300, 100, 200, 100, 300]);
        break;
      case 'error':
        navigator.vibrate([300, 100, 200, 100, 300]);
        break;
    }
  }
};

/**
 * Расчет расстояния между двумя точками
 */
export const calculateDistance = (
  x1: number, 
  y1: number, 
  x2: number, 
  y2: number
): number => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
};

/**
 * Ограничение значения между min и max
 */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.max(min, Math.min(value, max));
};

/**
 * Форматирование времени в MM:SS
 */
export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Обработка касания для мобильных устройств
 */
export const getTouchPosition = (
  event: React.TouchEvent | React.MouseEvent | TouchEvent | MouseEvent
): { x: number; y: number } => {
  if ('touches' in event && event.touches.length > 0) {
    return {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
    };
  } else if ('clientX' in event) {
    return {
      x: event.clientX,
      y: event.clientY
    };
  }
  return { x: 0, y: 0 };
};

/**
 * Проверка пересечения двух прямоугольников
 */
export const checkRectCollision = (
  rect1: { x: number; y: number; width: number; height: number },
  rect2: { x: number; y: number; width: number; height: number }
): boolean => {
  return rect1.x < rect2.x + rect2.width &&
         rect1.x + rect1.width > rect2.x &&
         rect1.y < rect2.y + rect2.height &&
         rect1.y + rect1.height > rect2.y;
};

/**
 * Генерация уникального ID
 */
export const generateUniqueId = (): string => {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};