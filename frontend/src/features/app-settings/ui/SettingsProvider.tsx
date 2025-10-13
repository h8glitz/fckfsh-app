import { useEffect } from 'react';
import { settingsStore } from '../model/settingsStore';

interface SettingsProviderProps {
  children: React.ReactNode;
}

export function SettingsProvider({ children }: SettingsProviderProps) {
  useEffect(() => {
    // Применяем сохраненные настройки при монтировании
    const { theme, language } = settingsStore.getState();
    
    // Применяем тему
    document.documentElement.setAttribute('data-theme', theme);
    
    // Применяем язык (если есть i18n)
    if ((window as any).i18n) {
      (window as any).i18n.changeLanguage(language);
    }
  }, []);
  
  return <>{children}</>;
}