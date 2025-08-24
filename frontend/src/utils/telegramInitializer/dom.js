import { CLOSE_BUTTON_SELECTORS, PROTECTION_STYLES } from './config';

export const removeElementsBySelectors = (selectors) => {
  try {
    selectors.forEach(selector => {
      document.querySelectorAll(selector).forEach(el => {
        try {
          el.style.display = 'none';
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          if (el.parentNode) el.parentNode.removeChild(el);
        } catch (e) {
          console.log('Не удалось удалить элемент:', e);
        }
      });
    });
  } catch (e) {
    console.error('Ошибка при удалении элементов:', e);
  }
};

export const removeCloseButton = () => removeElementsBySelectors(CLOSE_BUTTON_SELECTORS);

export const injectProtectionStyles = () => {
  const style = document.createElement('style');
  style.textContent = PROTECTION_STYLES;
  document.head.appendChild(style);
};