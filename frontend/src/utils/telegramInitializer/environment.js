import { OPTIMIZED_SCROLL_PATHS, OPTIMIZED_SCROLL_SELECTORS, SCROLLABLE_CONTAINER_SELECTORS } from './config';

export const isRunningInTelegram = () => !!window.Telegram?.WebApp;

export const isMobileDevice = () => {
  try {
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth <= 768;
    return isMobile || (hasTouch && isSmallScreen);
  } catch { return false; }
};

export const isOptimizedScrollPage = () => {
  try {
    const path = window.location.pathname;
    if (OPTIMIZED_SCROLL_PATHS.some(p => p === path || path.includes(p))) return true;
    return OPTIMIZED_SCROLL_SELECTORS.some(sel => document.querySelector(sel));
  } catch { return false; }
};

export const findScrollableContainer = (target) => {
  try {
    if (!target?.closest) return null;
    const selector = SCROLLABLE_CONTAINER_SELECTORS.join(', ');
    return target.closest(selector);
  } catch { return null; }
};