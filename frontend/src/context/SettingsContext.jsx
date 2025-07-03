import { createContext, useContext, useState, useEffect } from 'react';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  // Инициализация языка из localStorage, если есть
  const getInitialLanguage = () => {
    const saved = localStorage.getItem('app_language');
    return saved === 'ru' || saved === 'en' ? saved : 'ru';
  };
  const [theme, setTheme] = useState('light'); // 'light' | 'dark'
  const [language, setLanguage] = useState(getInitialLanguage()); // 'ru' | 'en'
  const [soundOn, setSoundOn] = useState(true);

  // Обновляем localStorage при смене языка
  const setLanguageAndPersist = (lang) => {
    setLanguage(lang);
    localStorage.setItem('app_language', lang);
  };

  // Функция для установки языка на основе Telegram данных
  const setLanguageFromTelegram = (languageCode) => {
    if (languageCode) {
      if (languageCode.startsWith('ru')) {
        setLanguageAndPersist('ru');
      } else if (languageCode.startsWith('en')) {
        setLanguageAndPersist('en');
      } else {
        setLanguageAndPersist('en');
      }
      console.log(`Язык установлен из Telegram: ${languageCode}`);
    }
  };

  return (
    <SettingsContext.Provider
      value={{ 
        theme, 
        setTheme, 
        language, 
        setLanguage: setLanguageAndPersist, 
        soundOn, 
        setSoundOn,
        setLanguageFromTelegram 
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
