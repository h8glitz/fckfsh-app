import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { SettingsContextValue, Theme, Language } from './types';

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings должен использоваться внутри SettingsProvider');
  }
  return context;
};

// Хук для создания settings store
export const useSettingsStore = () => {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as Theme) || 'light';
  });
  
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'ru';
  });
  
  const [soundOn, setSoundOnState] = useState<boolean>(() => {
    const saved = localStorage.getItem('soundOn');
    return saved ? saved === 'true' : true;
  });

  const setTheme = useCallback((newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Применяем тему к документу
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(newTheme);
  }, []);

  const setLanguage = useCallback((newLanguage: Language) => {
    setLanguageState(newLanguage);
    localStorage.setItem('language', newLanguage);
  }, []);

  const setSoundOn = useCallback((newSoundOn: boolean) => {
    setSoundOnState(newSoundOn);
    localStorage.setItem('soundOn', String(newSoundOn));
  }, []);

  // Применяем тему при загрузке
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
  }, []);

  return {
    theme,
    language,
    soundOn,
    setTheme,
    setLanguage,
    setSoundOn
  };
};

export { SettingsContext };