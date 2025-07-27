/**
 * Утилита для работы с Telegram WebApp
 * На основе официальной документации Telegram Mini Apps
 */

// Флаг для отслеживания инициализации
let isInitialized = false;

// Переменные для отслеживания свайпов
let touchStartY = 0;
let touchStartX = 0;
let isScrolling = false;

// ID таймеров для контроля кнопок
let backButtonTimerId = null;
let closeButtonTimerId = null;

/**
 * Определяет, является ли устройство мобильным
 * @returns {boolean}
 */
const isMobileDevice = () => {
  const userAgent = navigator.userAgent || navigator.vendor || window.opera;
  const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
  const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const isSmallScreen = window.innerWidth <= 768;
  
  return isMobile || (hasTouch && isSmallScreen);
};

/**
 * Предотвращает закрытие и сворачивание приложения при свайпе сверху вниз
 */
const preventSwipeClose = () => {
  let lastTouchY = 0;
  let preventNextScroll = false;

  const handleTouchStart = (e) => {
    touchStartY = e.touches[0].clientY;
    touchStartX = e.touches[0].clientX;
    lastTouchY = touchStartY;
    isScrolling = false;
    preventNextScroll = false;
  };

  const handleTouchMove = (e) => {
    if (!e.touches[0]) return;
    const touchY = e.touches[0].clientY;
    const touchX = e.touches[0].clientX;
    const deltaY = touchY - touchStartY;
    const deltaX = touchX - touchStartX;
    const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;

    // Проверяем, находимся ли мы на странице с оптимизированным скроллом
    const isOptimizedScrollPage = window.location.pathname.includes('/shop') || 
                                 window.location.pathname.includes('/news') ||
                                 window.location.pathname === '/' ||
                                 window.location.pathname.includes('/menu') ||
                                 document.querySelector('.shop-container') !== null || 
                                 document.querySelector('.news-container') !== null ||
                                 document.querySelector('.menu-container') !== null ||
                                 document.querySelector('[data-page="shop"]') !== null ||
                                 document.querySelector('[data-page="news"]') !== null ||
                                 document.querySelector('[data-page="menu"]') !== null;

    // Проверяем, происходит ли touch внутри скроллируемого контейнера
    const target = e.target;
    const scrollableContainer = target.closest('[style*="overflow-y: auto"], [style*="overflow-y:auto"], .overflow-y-auto');

    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      isScrolling = true;
      
      // Не блокируем скролл на страницах с оптимизированным скроллом или внутри скроллируемых контейнеров
      if (isOptimizedScrollPage || scrollableContainer) {
        return true; // Разрешаем любой скролл
      }
      
      // Обычная логика для других страниц
      if (currentScrollTop === 0 && deltaY > 0) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        preventNextScroll = true;
        return false;
      }
      if (currentScrollTop <= 10 && deltaY > 0) {
        window.scrollTo(0, 0);
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      if (currentScrollTop <= 20 && deltaY > 30) {
        e.preventDefault();
        e.stopPropagation();
        window.scrollTo(0, 0);
        return false;
      }
    }

    lastTouchY = touchY;
  };

  const handleTouchEnd = () => {
    const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Проверяем, находимся ли мы на странице с оптимизированным скроллом
    const isOptimizedScrollPage = window.location.pathname.includes('/shop') || 
                                 window.location.pathname.includes('/news') ||
                                 window.location.pathname === '/' ||
                                 window.location.pathname.includes('/menu') ||
                                 document.querySelector('.shop-container') !== null || 
                                 document.querySelector('.news-container') !== null ||
                                 document.querySelector('.menu-container') !== null ||
                                 document.querySelector('[data-page="shop"]') !== null ||
                                 document.querySelector('[data-page="news"]') !== null ||
                                 document.querySelector('[data-page="menu"]') !== null;
    
    // Не сбрасываем скролл автоматически на страницах с оптимизированным скроллом
    if (!isOptimizedScrollPage && currentScrollTop > 0 && currentScrollTop < 30) {
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 50);
    }
    
    isScrolling = false;
    preventNextScroll = false;
  };

  const handleScroll = (e) => {
    const currentScrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    // Проверяем, находимся ли мы на странице с оптимизированным скроллом
    const isOptimizedScrollPage = window.location.pathname.includes('/shop') || 
                                 window.location.pathname.includes('/news') ||
                                 window.location.pathname === '/' ||
                                 window.location.pathname.includes('/menu') ||
                                 document.querySelector('.shop-container') !== null || 
                                 document.querySelector('.news-container') !== null ||
                                 document.querySelector('.menu-container') !== null ||
                                 document.querySelector('[data-page="shop"]') !== null ||
                                 document.querySelector('[data-page="news"]') !== null ||
                                 document.querySelector('[data-page="menu"]') !== null;
    
    // Проверяем, происходит ли скролл внутри скроллируемого контейнера
    const target = e.target;
    const scrollableContainer = target.closest && target.closest('[style*="overflow-y: auto"], [style*="overflow-y:auto"], .overflow-y-auto');
    
    // Не блокируем скролл на страницах с оптимизированным скроллом или внутри скроллируемых контейнеров
    if (isOptimizedScrollPage || scrollableContainer) {
      return true;
    }
    
    if (currentScrollTop < 0) {
      e.preventDefault();
      e.stopPropagation();
      window.scrollTo(0, 0);
      return false;
    }
    if (preventNextScroll && currentScrollTop <= 10) {
      e.preventDefault();
      window.scrollTo(0, 0);
      return false;
    }
  };

  document.addEventListener('touchstart', handleTouchStart, { passive: false, capture: true });
  document.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });
  document.addEventListener('touchend', handleTouchEnd, { passive: false, capture: true });
  document.addEventListener('scroll', handleScroll, { passive: false, capture: true });
  document.body.addEventListener('touchstart', handleTouchStart, { passive: false, capture: true });
  document.body.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });

  console.log('Защита от закрытия и сворачивания при свайпе активирована');
};

/**
 * Удаляет кнопку закрытия из DOM полностью
 */
const removeCloseButton = () => {
  try {
    const selectors = [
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
    
    selectors.forEach(selector => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => {
        // Сначала делаем невидимым
        el.style.display = 'none';
        el.style.opacity = '0';
        el.style.visibility = 'hidden';
        el.style.pointerEvents = 'none';
        
        // Затем удаляем из DOM, если это возможно
        try {
          if (el.parentNode) {
            el.parentNode.removeChild(el);
          }
        } catch (e) {
          console.log('Не удалось удалить элемент:', e);
        }
      });
    });
  } catch (e) {
    console.error('Ошибка при удалении кнопки закрытия:', e);
  }
};

/**
 * Настраивает защиту от случайного закрытия и сворачивания приложения
 */
const setupSwipeProtection = () => {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    // Отключаем подтверждение закрытия
    tg.disableClosingConfirmation();
    
    // Расширяем приложение только на мобильных устройствах
    if (isMobileDevice()) {
      tg.expand();
    }
    
    preventSwipeClose();

    // Дополнительная защита через CSS, включая скрытие стандартной кнопки закрытия
    const style = document.createElement('style');
    style.textContent = `
      /* Общие настройки overscroll */
      html, body { overscroll-behavior: none !important; -webkit-overflow-scrolling: touch; touch-action: pan-y pan-x !important; }
      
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
      body::before { content:''; display:block; height:1px; position:absolute; top:-1px; width:100%; pointer-events:none; }
      
      /* Отключаем callout и выделение */
      body, * { -webkit-touch-callout: none; -webkit-user-select: none; }
      
      /* Возвращаем выделение в полях ввода */
      input, textarea, [contenteditable] { -webkit-user-select: auto; user-select: auto; touch-action: auto; }
    `;
    document.head.appendChild(style);

    // Принудительный скролл в начало
    window.scrollTo(0, 1);
    setTimeout(() => window.scrollTo(0, 0), 100);

    // Поддерживаем развернутое состояние только на мобильных устройствах
    if (isMobileDevice()) {
      const keepExpanded = () => { 
        if (tg && !tg.isExpanded) tg.expand();
        removeCloseButton();
      };
      setInterval(keepExpanded, 500);
      tg.onEvent('viewportChanged', () => { 
        if (!tg.isExpanded) tg.expand();
        removeCloseButton();
      });
    }

    console.log('Защита от свайпа и сворачивания настроена');
  } catch (error) {
    console.error('Ошибка при настройке защиты от свайпа:', error);
  }
};

/**
 * Настраивает специальную обработку для страницы магазина
 */
const setupShopPageScrollFix = () => {
  try {
    // Проверяем текущий URL и устанавливаем соответствующие атрибуты
    const checkAndSetAttributes = () => {
      const isShopPage = window.location.pathname.includes('/shop');
      
      if (isShopPage) {
        document.body.setAttribute('data-page', 'shop');
        const shopContainers = document.querySelectorAll('.shop-container, .shop-page, #shop, [data-page="shop"]');
        if (shopContainers.length === 0) {
          // Если контейнер магазина еще не найден, добавляем класс к body
          document.body.classList.add('shop-container');
        }
        
        // Разрешаем скролл для тела страницы
        document.body.style.overscrollBehavior = 'auto';
        document.body.style.touchAction = 'auto';
        document.documentElement.style.overscrollBehavior = 'auto';
        document.documentElement.style.touchAction = 'auto';
        
        console.log('Применены специальные настройки скролла для страницы магазина');
      } else {
        document.body.removeAttribute('data-page');
        document.body.classList.remove('shop-container');
      }
    };
    
    // Выполняем проверку при загрузке
    checkAndSetAttributes();
    
    // Наблюдаем за изменениями URL
    const originalPushState = window.history.pushState;
    window.history.pushState = function() {
      originalPushState.apply(this, arguments);
      setTimeout(checkAndSetAttributes, 100);
    };
    
    window.addEventListener('popstate', () => {
      setTimeout(checkAndSetAttributes, 100);
    });
    
  } catch (error) {
    console.error('Ошибка при настройке специальных правил для страницы магазина:', error);
  }
};

/**
 * Обеспечивает постоянное отображение кнопки "назад" и скрытие кнопки закрытия
 */
const ensureBackButtonVisible = () => {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    
    // Очищаем предыдущие таймеры, если они есть
    if (backButtonTimerId) clearInterval(backButtonTimerId);
    if (closeButtonTimerId) clearInterval(closeButtonTimerId);
    
    // Сначала удаляем все возможные кнопки закрытия
    removeCloseButton();
    
    // Показываем кнопку "назад"
    if (tg.BackButton) {
      tg.BackButton.show();
      tg.BackButton.onClick(() => window.history.back());
    }
    
    // Запускаем периодическую проверку и удаление кнопок закрытия
    closeButtonTimerId = setInterval(removeCloseButton, 300);
    
    // Запускаем периодическую проверку и показ кнопки назад
    backButtonTimerId = setInterval(() => {
      if (tg.BackButton && !tg.BackButton.isVisible) {
        tg.BackButton.show();
      }
    }, 300);
    
    // Обработка событий видимости/активности страницы
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        setTimeout(() => {
          if (tg.BackButton) tg.BackButton.show();
          removeCloseButton();
        }, 100);
      }
    });
    
    // Дополнительно по событию фокуса окна
    window.addEventListener('focus', () => {
      setTimeout(() => {
        if (tg.BackButton) tg.BackButton.show();
        removeCloseButton();
      }, 100);
    });
    
    // MutationObserver для отслеживания изменений в DOM
    const observer = new MutationObserver(mutations => {
      let shouldRemove = false;
      
      mutations.forEach(mutation => {
        if (mutation.addedNodes && mutation.addedNodes.length) {
          shouldRemove = true;
        }
      });
      
      if (shouldRemove) {
        removeCloseButton();
        if (tg.BackButton && !tg.BackButton.isVisible) {
          tg.BackButton.show();
        }
      }
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true
    });
    
    console.log('Настроено постоянное отображение кнопки "назад"');
  } catch (error) {
    console.error('Ошибка при настройке кнопки назад:', error);
  }
};

/**
 * Запрашивает полноэкранный режим и расширение в Telegram WebApp
 * @returns {boolean} Успешность запроса
 */
export const requestFullscreenMode = () => {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) {
      console.warn('Telegram WebApp не найден');
      return false;
    }
    
    // Применяем полноэкранный режим только на мобильных устройствах
    if (isMobileDevice()) {
      tg.expand();
      if (!tg.isFullscreen) tg.requestFullscreen();
    }
    
    setupSwipeProtection();
    setupShopPageScrollFix(); // Добавляем специальные настройки для магазина
    ensureBackButtonVisible();
    return true;
  } catch (error) {
    console.error('Ошибка при запросе полноэкранного режима:', error);
    return false;
  }
};

/**
 * Инициализирует Telegram WebApp и настраивает кнопку "назад"
 * @returns {Object}
 */
export const initTelegramWebApp = () => {
  try {
    // Удаляем кнопку закрытия в любом случае
    removeCloseButton();
    
    if (isInitialized) {
      console.log('Telegram WebApp уже инициализирован');
      ensureBackButtonVisible(); // Повторно настраиваем кнопку назад даже если уже инициализирован
      setupShopPageScrollFix(); // Добавляем специальные настройки для магазина
      return { available: true, alreadyInitialized: true, user: getTelegramUserData() };
    }

    const tg = window.Telegram?.WebApp;
    if (!tg) {
      console.warn('Telegram WebApp не найден');
      return { available: false };
    }

    tg.ready();
    tg.disableClosingConfirmation();
    
    // Расширяем приложение только на мобильных устройствах
    if (isMobileDevice()) {
      tg.expand();
    }
    
    requestFullscreenMode();
    setupShopPageScrollFix(); // Добавляем специальные настройки для магазина
    
    // Настройка кнопки "назад" вместо крестика
    ensureBackButtonVisible();
    
    // Также скрываем другие элементы при переходе между страницами и загрузке компонентов
    window.addEventListener('popstate', () => {
      setTimeout(ensureBackButtonVisible, 50);
      setTimeout(removeCloseButton, 100);
      setTimeout(removeCloseButton, 300);
      setTimeout(removeCloseButton, 500);
      setTimeout(setupShopPageScrollFix, 100); // Проверяем настройки скролла при навигации
    });
    
    // Дополнительная обработка событий роутинга для React
    const originalPushState = window.history.pushState;
    window.history.pushState = function() {
      originalPushState.apply(this, arguments);
      setTimeout(ensureBackButtonVisible, 50);
      setTimeout(removeCloseButton, 100);
      setTimeout(removeCloseButton, 300);
      setTimeout(removeCloseButton, 500);
      setTimeout(setupShopPageScrollFix, 100); // Проверяем настройки скролла при навигации
    };
    
    // Обработка событий загрузки страницы
    window.addEventListener('load', () => {
      setTimeout(ensureBackButtonVisible, 50);
      setTimeout(removeCloseButton, 100);
      setTimeout(removeCloseButton, 300);
      setTimeout(setupShopPageScrollFix, 100); // Проверяем настройки скролла при загрузке
    });

    console.log('Telegram WebApp инициализирован успешно');
    isInitialized = true;

    // Обработка реферального кода
    let referralCode = null;
    const param = tg.initDataUnsafe?.start_param || new URLSearchParams(window.location.search).get('tgWebAppStartParam');
    console.log('Обработка реферального кода - param:', param);
    console.log('URL search params:', window.location.search);
    console.log('tgWebAppStartParam:', new URLSearchParams(window.location.search).get('tgWebAppStartParam'));
    
    if (param?.startsWith('ref_')) {
      referralCode = param.substring(4);
      sessionStorage.setItem('referral_code', referralCode);
      console.log('Реферальный код сохранен в sessionStorage (старый формат):', referralCode);
    } else if (param) {
      // Новый формат для Telegram мини-приложений - параметр передается напрямую как реферальный код
      referralCode = param;
      sessionStorage.setItem('referral_code', referralCode);
      console.log('Реферальный код сохранен в sessionStorage (новый формат):', referralCode);
    } else {
      console.log('Параметр start_param не найден');
    }

    return { available: true, user: getTelegramUserData(), tg, referralCode };
  } catch (error) {
    console.error('Ошибка при инициализации Telegram WebApp:', error);
    return { available: false, error: error.message };
  }
};

/**
 * Получение сохраненных данных пользователя
 * @returns {Object|null}
 */
export const getTelegramUserData = () => {
  try {
    const tg = window.Telegram?.WebApp;
    if (tg?.initDataUnsafe?.user) {
      return {
        telegramId: tg.initDataUnsafe.user.id.toString(),
        username: tg.initDataUnsafe.user.username || tg.initDataUnsafe.user.first_name,
        photoUrl: tg.initDataUnsafe.user.photo_url || null,
        firstName: tg.initDataUnsafe.user.first_name || null,
        lastName: tg.initDataUnsafe.user.last_name || null,
        source: 'telegram_webapp'
      };
    }
    const stored = sessionStorage.getItem('telegram_user') || localStorage.getItem('telegram_user_backup');
    return stored ? JSON.parse(stored) : null;
  } catch (e) {
    console.error('Ошибка при получении данных пользователя:', e);
    return null;
  }
};

/**
 * Проверяет, запущено ли приложение в Telegram WebApp
 * @returns {boolean}
 */
export const isRunningInTelegram = () => !!window.Telegram?.WebApp;

/**
 * Проверяет, является ли устройство мобильным
 * @returns {boolean}
 */
export const isMobile = isMobileDevice;

/**
 * Получает реферальный код из sessionStorage
 * @returns {string|null}
 */
export const getReferralCode = () => {
  try { return sessionStorage.getItem('referral_code'); } catch { return null; }
};

/**
 * Очищает сохраненный реферальный код
 */
export const clearReferralCode = () => { try { sessionStorage.removeItem('referral_code'); } catch {} };

/**
 * Принудительно включает защиту от свайпа
 */
export const enableSwipeProtection = setupSwipeProtection;

/**
 * Принудительно включает кнопку назад и скрывает кнопку закрытия
 */
export const forceBackButtonOnly = ensureBackButtonVisible;

/**
 * Принудительно удаляет кнопку закрытия
 */
export const forceRemoveCloseButton = removeCloseButton;

/**
 * Исправляет проблему скролла в магазине
 */
export const fixShopScroll = setupShopPageScrollFix;

/**
 * Устанавливает минимальную высоту и дополнительную защиту от сворачивания
 */
export const setMinimumHeight = () => {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    const minHeight = Math.max(window.innerHeight || 600, 600);
    document.body.style.minHeight = `${minHeight}px`;
    document.documentElement.style.minHeight = `${minHeight}px`;
    let div = document.getElementById('swipe-protection-top');
    if (!div) {
      div = document.createElement('div');
      div.id = 'swipe-protection-top';
      div.style.cssText = `position:absolute; top:-10px; left:0; width:100%; height:10px; pointer-events:none;`;
      document.body.insertBefore(div, document.body.firstChild);
    }
    // Обработчик изменения размера только для мобильных устройств
    if (isMobileDevice()) {
      const resizeHandler = () => { 
        if (!tg.isExpanded) setTimeout(() => tg.expand(), 50); 
        ensureBackButtonVisible(); // Также обеспечиваем видимость кнопки назад при изменении размеров
        removeCloseButton(); // Удаляем кнопку закрытия
        setupShopPageScrollFix(); // Проверяем настройки скролла
      };
      window.addEventListener('resize', resizeHandler);
      window.addEventListener('orientationchange', resizeHandler);
    }
    console.log('Установлена минимальная высота и дополнительная защита:', minHeight);
  } catch (error) {
    console.error('Ошибка при установке минимальной высоты:', error);
  }
};

/**
 * Принудительно поддерживает развернутое состояние приложения
 */
export const forceExpandedState = () => {
  try {
    const tg = window.Telegram?.WebApp;
    if (!tg) return null;
    
    // Принудительное расширение только на мобильных устройствах
    if (!isMobileDevice()) {
      console.log('Принудительное расширение отключено для ПК');
      return null;
    }
    
    tg.expand();
    const intervalId = setInterval(() => { 
      if (!tg.isExpanded) tg.expand(); 
      ensureBackButtonVisible(); // Постоянно проверяем и настраиваем кнопку назад
      removeCloseButton(); // Удаляем кнопку закрытия
    }, 200);
    
    if (typeof tg.onEvent === 'function') {
      tg.onEvent('viewportChanged', () => setTimeout(() => { 
        if (!tg.isExpanded) tg.expand(); 
        ensureBackButtonVisible(); // При изменении вьюпорта также настраиваем кнопку
        removeCloseButton(); // Удаляем кнопку закрытия
      }, 10));
    }
    
    console.log('Принудительное поддержание развернутого состояния активировано');
    return intervalId;
  } catch (error) {
    console.error('Ошибка при установке принудительного развертывания:', error);
    return null;
  }
};
