import { useStore } from 'zustand';
import { settingsStore } from './settingsStore';

export function useSettings() {
  const store = useStore(settingsStore);
  
  return {
    // Состояние
    theme: store.theme,
    language: store.language,
    soundOn: store.soundOn,
    
    // Методы
    setTheme: store.setTheme,
    setLanguage: store.setLanguage,
    setSoundOn: store.setSoundOn,
    toggleTheme: store.toggleTheme,
    toggleSound: store.toggleSound,
    reset: store.reset
  };
}