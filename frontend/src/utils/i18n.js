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
import enInventory from '../locales/en/inventory.json';
import ruInventory from '../locales/ru/inventory.json';
import enAvatar from '../locales/en/avatar.json';
import ruAvatar from '../locales/ru/avatar.json';
import enModal from '../locales/en/modal.json';
import ruModal from '../locales/ru/modal.json';
import enLighting from '../locales/en/lighting.json';
import ruLighting from '../locales/ru/lighting.json';
import enBrands from '../locales/en/brands.json';
import ruBrands from '../locales/ru/brands.json';
import enGames from '../locales/en/games.json';
import ruGames from '../locales/ru/games.json';

// Объединение всех файлов локализации с использованием пространств имен
const translations = {
  en: {
    settings: enSettings,
    menu: enMenu,
    footer: enFooter,
    main: enMain,
    friends: enFriends,
    inventory: enInventory,
    avatar: enAvatar,
    modal: enModal,
    lighting: enLighting,
    brands: enBrands,
    games: enGames
  },
  ru: {
    settings: ruSettings,
    menu: ruMenu,
    footer: ruFooter,
    main: ruMain,
    friends: ruFriends,
    inventory: ruInventory,
    avatar: ruAvatar,
    modal: ruModal,
    lighting: ruLighting,
    brands: ruBrands,
    games: ruGames
  }
};

export const useTranslation = () => {
  const { language } = useSettings();

  const t = (key) => {
    // Разделяем ключ на части (например, 'settings.title' -> ['settings', 'title'])
    const keys = key.split('.');
    
    // Если ключ без пространства имен, пробуем найти его во всех файлах
    if (keys.length === 1) {
      // Сначала проверяем в каждом пространстве имен
      const namespaces = Object.keys(translations[language]);
      for (const ns of namespaces) {
        if (translations[language][ns][key] !== undefined) {
          return translations[language][ns][key];
        }
      }
      
      console.warn(`Translation key "${key}" not found for language "${language}"`);
      return key; // Возвращаем ключ, если перевод не найден
    }
    
    // Если ключ с пространством имен (например, 'footer.profile')
    const namespace = keys[0];
    const translationKey = keys.slice(1).join('.');
    
    if (!translations[language][namespace]) {
      console.warn(`Translation namespace "${namespace}" not found for language "${language}"`);
      return key;
    }
    
    // Получаем объект перевода для текущего пространства имен
    let translation = translations[language][namespace];
    
    // Проходим по оставшимся частям ключа
    const remainingKeys = keys.slice(1);
    for (const k of remainingKeys) {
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