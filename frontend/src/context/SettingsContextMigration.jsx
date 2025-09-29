import { createContext, useContext } from 'react';
import { useSettings } from '@/features/app-settings';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const settings = useSettings();
  
  // Адаптируем API для обратной совместимости
  const value = {
    theme: settings.theme,
    setTheme: settings.setTheme,
    language: settings.language,
    setLanguage: settings.setLanguage,
    soundOn: settings.soundOn,
    setSoundOn: settings.setSoundOn
  };
  
  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

const useSettingsLegacy = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings должен использоваться внутри SettingsProvider');
  }
  return context;
};

// Экспортируем с оригинальным именем
export { useSettingsLegacy as useSettings };