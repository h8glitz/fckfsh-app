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

import ruGames from '../locales/ru/games.json';
import enGames from '../locales/en/games.json';
import enModals from '../locales/en/modals.json';
import ruModals from '../locales/ru/modals.json';

export const setLanguageFromTelegram = (tgInitData) => {
  const tgLang = tgInitData?.language_code?.toLowerCase();
  const chosenLang = tgLang === 'ru' ? 'ru' : 'en';
  try { localStorage.setItem('appLanguage', chosenLang); } catch (_) {}
  return chosenLang;
};

import ruExchange from '../locales/ru/exchange.json';
import enExchange from '../locales/en/exchange.json';

import enNews from '../locales/en/news.json';
import ruNews from '../locales/ru/news.json';

// Объединение всех файлов локализации
const translations = {
  en: {
    ...enSettings,
    ...enMenu,
    ...enMain,
    ...enFriends,
    ...enExchange,
    ...enGames,
    ...enBrands,
    ...enModals,
    ...enNews,
    footer: enFooter
  },
  ru: {
    ...ruSettings,
    ...ruMenu,
    ...ruMain,
    ...ruFriends,
    ...ruExchange,
    ...ruGames,
    ...ruBrands,
    ...ruModals,
    ...ruNews,
    footer: ruFooter,
   
  }
};

// Отладочная информация для проверки загрузки переводов
console.log('Loaded translations for miniGames:', {
  ru_availableIn: translations.ru.miniGames?.availableIn,
  ru_hoursShort: translations.ru.miniGames?.hoursShort,
  ru_minutesShort: translations.ru.miniGames?.minutesShort
});

export const useTranslation = () => {
  const { language } = useSettings();

  const t = (key) => {
    // Специальная обработка для miniGames.description
    if (key === "miniGames.description") {
      return language === "ru" ? "Играй и выигрывай призы!" : "Play and win prizes!";
    }
    
    // Сначала проверяем, есть ли точный ключ в переводах
    if (translations[language][key] !== undefined) {
      return translations[language][key];
    }
    
    // Если точного ключа нет, пробуем разбить по точкам и найти вложенный объект
    const keys = key.split('.');
    let translation = translations[language];
    for (const k of keys) {
      if (!translation || typeof translation !== 'object' || !(k in translation)) {
        console.warn(`Translation key "${key}" not found for language "${language}"`);
        return key;
      }
      translation = translation[k];
    }
    // Если в результате получился объект, а не строка, возвращаем ключ как fallback
    if (typeof translation === 'object') {
      console.warn(`Translation for key "${key}" resolved to an object, expected string.`);
      return key;
    }
    return translation;
  };

  return { t };
}; 