import { createContext, useContext, useState, useEffect } from 'react';
import { isRunningInTelegram } from '../utils/telegramInitializer';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  // Функция для определения языка по умолчанию
  const getDefaultLanguage = () => {
    try {
      // Проверяем, запущено ли приложение в Telegram
      if (isRunningInTelegram() && window.Telegram?.WebApp) {
        // Получаем язык из Telegram WebApp
        const tgLanguage = window.Telegram.WebApp.initDataUnsafe?.user?.language_code;
        
        // Если язык определен и это русский или английский, используем его
        if (tgLanguage) {
          console.log('Язык Telegram:', tgLanguage);
          
          // Поддерживаем ru, ru-RU и другие варианты русского языка
          if (tgLanguage.startsWith('ru')) {
            return 'ru';
          }
          
          // Для всех остальных языков используем английский
          return 'en';
        }
      }
      
      // Если не в Telegram или язык не определен, проверяем localStorage
      const savedLanguage = localStorage.getItem('app_language');
      if (savedLanguage === 'ru' || savedLanguage === 'en') {
        return savedLanguage;
      }
      
      // В крайнем случае используем язык браузера
      const browserLang = navigator.language || navigator.userLanguage;
      return browserLang && browserLang.startsWith('ru') ? 'ru' : 'en';
    } catch (error) {
      console.error('Ошибка при определении языка:', error);
      return 'ru'; // По умолчанию русский
    }
  };

  const [theme, setTheme] = useState('light'); // 'light' | 'dark'
  const [language, setLanguage] = useState(getDefaultLanguage()); // 'ru' | 'en'
  const [soundOn, setSoundOn] = useState(true);

  // Сохраняем выбранный язык в localStorage при изменении
  useEffect(() => {
    try {
      localStorage.setItem('app_language', language);
    } catch (error) {
      console.error('Ошибка при сохранении языка:', error);
    }
  }, [language]);

  return (
    <SettingsContext.Provider
      value={{ theme, setTheme, language, setLanguage, soundOn, setSoundOn }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
