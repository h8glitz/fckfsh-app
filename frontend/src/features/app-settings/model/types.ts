// Типы для управления настройками приложения

export type AppTheme = 'light' | 'dark';
export type AppLanguage = 'ru' | 'en';

export interface SettingsState {
  theme: AppTheme;
  language: AppLanguage;
  soundOn: boolean;
}

export interface SettingsActions {
  setTheme: (theme: AppTheme) => void;
  setLanguage: (language: AppLanguage) => void;
  setSoundOn: (soundOn: boolean) => void;
  toggleTheme: () => void;
  toggleSound: () => void;
  reset: () => void;
}