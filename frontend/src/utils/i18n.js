import { useSettings } from '../context/SettingsContext';
import enSettings from '../locales/en/settings.json';
import ruSettings from '../locales/ru/settings.json';
import enMenu from '../locales/en/menu.json';
import ruMenu from '../locales/ru/menu.json';
import enFooter from '../locales/en/footer.json';
import ruFooter from '../locales/ru/footer.json';
import enMain from '../locales/en/main.json';
import ruMain from '../locales/ru/main.json';

// Объединение всех файлов локализации
const translations = {
  en: {
    ...enSettings,
    ...enMenu,
    ...enFooter,
    ...enMain
  },
  ru: {
    ...ruSettings,
    ...ruMenu,
    ...ruFooter,
    ...ruMain
  }
};

export const useTranslation = () => {
  const { language } = useSettings();

  const t = (key) => {
    // Разделяем ключ на части (например, 'settings.title' -> ['settings', 'title'])
    const keys = key.split('.');
    
    // Получаем объект перевода для текущего языка
    let translation = translations[language];
    
    // Проходим по каждой части ключа
    for (const k of keys) {
      if (!translation || !translation[k]) {
        console.warn(`Translation key "${key}" not found for language "${language}"`);
        return key; // Возвращаем ключ, если перевод не найден
      }
      translation = translation[k];
    }
    
    return translation;
  };

  return { t };
}; 