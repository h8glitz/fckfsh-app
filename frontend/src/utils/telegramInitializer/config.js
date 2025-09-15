/**
 * Конфигурация для Telegram WebApp инициализатора
 */

// Селекторы для поиска кнопок закрытия
export const CLOSE_BUTTON_SELECTORS = [
  '#telegram-web-app-close-button',
  '.telegram-web-app-close-button',
  'tg-close-button',
  '[data-role="close-button"]',
  '[aria-label="Close"]',
  '[title="Close"]',
  '[class*="close"]',
  '[id*="close"]',
  '[class*="Close"]',
  '[id*="Close"]'
];

// Страницы с оптимизированным скроллом
export const OPTIMIZED_SCROLL_PATHS = ['/shop', '/news', '/', '/menu'];

// Селекторы контейнеров с оптимизированным скроллом
export const OPTIMIZED_SCROLL_SELECTORS = [
  '.shop-container',
  '.news-container', 
  '.menu-container',
  '[data-page="shop"]',
  '[data-page="news"]',
  '[data-page="menu"]'
];

// Селекторы скроллируемых контейнеров
export const SCROLLABLE_CONTAINER_SELECTORS = [
  '[style*="overflow-y: auto"]',
  '[style*="overflow-y:auto"]', 
  '.overflow-y-auto'
];

// Таймауты и интервалы
export const TIMERS = {
  KEEP_EXPANDED_INTERVAL: 500,
  BUTTON_CHECK_INTERVAL: 300,
  FORCE_EXPANDED_INTERVAL: 200,
  SCROLL_RESET_TIMEOUT: 100,
  NAVIGATION_TIMEOUT: 100,
  VISIBILITY_TIMEOUT: 100,
  MUTATION_TIMEOUT: 10
};

// CSS стили для защиты от закрытия
export const PROTECTION_STYLES = `
  /* Общие настройки overscroll */
  html, body { 
    overscroll-behavior: none !important; 
    -webkit-overflow-scrolling: touch; 
    touch-action: pan-y pan-x !important; 
  }
  
  /* Разрешаем нормальный скролл для страницы магазина */
  .shop-container, [data-page="shop"] { 
    overscroll-behavior: auto !important; 
    touch-action: auto !important; 
  }
  
  /* Скрываем стандартную кнопку закрытия */
  #telegram-web-app-close-button, .telegram-web-app-close-button, tg-close-button, 
  [data-role="close-button"], [aria-label="Close"], [title="Close"], 
  [class*="close-button"], [id*="close-button"], [class*="CloseButton"], [id*="CloseButton"] { 
    display: none !important; 
    opacity: 0 !important; 
    pointer-events: none !important; 
    visibility: hidden !important; 
    position: absolute !important; 
    z-index: -9999 !important;
    width: 0 !important;
    height: 0 !important;
    transform: scale(0) !important;
  }
  
  /* Создаём невидимый элемент сверху */
  body::before { 
    content:''; 
    display:block; 
    height:1px; 
    position:absolute; 
    top:-1px; 
    width:100%; 
    pointer-events:none; 
  }
  
  /* Отключаем callout и выделение */
  body, * { 
    -webkit-touch-callout: none; 
    -webkit-user-select: none; 
  }
  
  /* Возвращаем выделение в полях ввода */
  input, textarea, [contenteditable] { 
    -webkit-user-select: auto; 
    user-select: auto; 
    touch-action: auto; 
  }
`;