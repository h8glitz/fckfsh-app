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
import enGames from '../locales/en/games.json';
import ruGames from '../locales/ru/games.json';
import enModals from '../locales/en/modals.json';
import ruModals from '../locales/ru/modals.json';
import enExchange from '../locales/en/exchange.json';
import ruExchange from '../locales/ru/exchange.json';
import enNews from '../locales/en/news.json';
import ruNews from '../locales/ru/news.json';

export const setLanguageFromTelegram = (tgInitData) => {
  const tgLang = tgInitData?.language_code?.toLowerCase();
  const chosenLang = tgLang === 'ru' ? 'ru' : 'en';
  try { localStorage.setItem('appLanguage', chosenLang); } catch (_) {}
  return chosenLang;
};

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
    footer: enFooter,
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
  },
};

// Optional debug info for miniGames translations
console.log('Loaded translations for miniGames:', {
  ru_availableIn: translations.ru.miniGames?.availableIn,
  ru_hoursShort: translations.ru.miniGames?.hoursShort,
  ru_minutesShort: translations.ru.miniGames?.minutesShort,
});

export const useTranslation = () => {
  const { language } = useSettings();

  const t = (key) => {
    if (key === 'miniGames.description') {
      return language === 'ru' ? 'Играй и выигрывай призы!' : 'Play and win prizes!';
    }
    // Direct lookup
    if (translations[language][key] !== undefined) {
      return translations[language][key];
    }
    // Nested keys (e.g., "footer.news")
    const keys = key.split('.');
    let value = translations[language];
    for (const k of keys) {
      if (!value || typeof value !== 'object' || !(k in value)) {
        console.warn(`Translation key "${key}" not found for language "${language}"`);
        return key;
      }
      value = value[k];
    }
    if (typeof value === 'object') {
      console.warn(`Translation for key "${key}" resolved to an object, expected string.`);
      return key;
    }
    return value;
  };

  return { t };
};