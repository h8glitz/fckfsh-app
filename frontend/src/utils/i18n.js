import { useSettings } from '../context/SettingsContext';
import enSettings from '../locales/en/settings.json';
import ruSettings from '../locales/ru/settings.json';
import enMenu from '../locales/en/menu.json';
import ruMenu from '../locales/ru/menu.json';
import enFooter from '../locales/en/footer.json';
import ruFooter from '../locales/ru/footer.json';
import enMain from '../locales/en/main.json';
import ruMain from '../locales/ru/main.json';
import enFriends from '../locales/en/friends.json';
import ruFriends from '../locales/ru/friends.json';
import enBrands from '../locales/en/brands.json';
import ruBrands from '../locales/ru/brands.json';

import ruExchange from '../locales/ru/exchange.json';

// Объединение всех файлов локализации
const translations = {
  en: {
    ...enSettings,
    ...enMenu,
    ...enFooter,
    ...enMain,
    ...enFriends,
    ...enBrands
  },
  ru: {
    ...ruSettings,
    ...ruMenu,
    ...ruFooter,
    ...ruMain,
    ...ruFriends,
    ...ruBrands,
    ...ruExchange
  }
};

// Отладочная информация для проверки загрузки переводов
console.log('Loaded translations for miniGames:', {
  ru_availableIn: translations.ru.miniGames?.availableIn,
  ru_hoursShort: translations.ru.miniGames?.hoursShort,
  ru_minutesShort: translations.ru.miniGames?.minutesShort
});

export const useTranslation = () => {
  const { language: contextLanguage } = useSettings();
 
  const t = (key, options) => {
    // Получаем язык из localStorage как основной источник, иначе из контекста
    const storedSettings = localStorage.getItem('app-settings');
    const language = storedSettings ? JSON.parse(storedSettings).language : contextLanguage;

    // Специальная обработка для miniGames.description
    if (key === "miniGames.description") {
      return language === "ru" ? "Играй и выигрывай призы!" : "Play and win prizes!";
    }

    // Разбиваем ключ по точкам для поиска вложенного значения
    const keys = key.split('.');
    let translation = translations[language];
    for (const k of keys) {
      if (!translation || typeof translation !== 'object' || !(k in translation)) {
        console.warn(`Translation key "${key}" not found for language "${language}"`);
        return key; // Возвращаем ключ, если перевод не найден
      }
      translation = translation[k];
    }

    // Если перевод найден и является строкой, выполняем интерполяцию
    if (typeof translation === 'string' && options) {
      return Object.keys(options).reduce((acc, currentKey) => {
        const regex = new RegExp(`{{${currentKey}}}`, 'g');
        return acc.replace(regex, options[currentKey]);
      }, translation);
    }

    return translation;
  };

  return { t };
}; 