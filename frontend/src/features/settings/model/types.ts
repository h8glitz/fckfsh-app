export type Theme = 'light' | 'dark';
export type Language = 'en' | 'ru';

export interface SettingsState {
  theme: Theme;
  language: Language;
  soundOn: boolean;
}

export interface SettingsContextValue extends SettingsState {
  setTheme: (theme: Theme) => void;
  setLanguage: (language: Language) => void;
  setSoundOn: (soundOn: boolean) => void;
}