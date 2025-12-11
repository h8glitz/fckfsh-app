import { create } from 'zustand';
import { devtools, persist, subscribeWithSelector } from 'zustand/middleware';
import { SettingsState, SettingsActions, AppTheme, AppLanguage } from './types';
import { getThemeManager } from '@/shared/lib/theme-manager';

type SettingsStore = SettingsState & SettingsActions;

const initialState: SettingsState = {
  theme: 'light',
  language: 'ru',
  soundOn: true,
};

export const settingsStore = create<SettingsStore>()(
  devtools(
    persist(
      subscribeWithSelector((set) => ({
        ...initialState,

        setTheme: (theme) => {
          set({ theme });
          // Применяем тему к DOM через ThemeManager
          if (typeof window !== 'undefined') {
            document.documentElement.setAttribute('data-theme', theme);
            // Интеграция с новой системой темы
            getThemeManager().setTheme(theme);
          }
        },

        setLanguage: (language) => {
          set({ language });
          // Здесь можно добавить логику для смены языка в i18n
          if (typeof window !== 'undefined' && (window as any).i18n) {
            (window as any).i18n.changeLanguage(language);
          }
        },

        setSoundOn: (soundOn) => {
          set({ soundOn });
        },

        toggleTheme: () => {
          set((state) => {
            const newTheme = state.theme === 'light' ? 'dark' : 'light';
            // Применяем тему к DOM через ThemeManager
            if (typeof window !== 'undefined') {
              document.documentElement.setAttribute('data-theme', newTheme);
              // Интеграция с новой системой темы
              getThemeManager().setTheme(newTheme);
            }
            return { theme: newTheme };
          });
        },

        toggleSound: () => {
          set((state) => ({ soundOn: !state.soundOn }));
        },

        reset: () => {
          set(initialState);
          // Применяем дефолтную тему к DOM
          if (typeof window !== 'undefined') {
            document.documentElement.setAttribute('data-theme', initialState.theme);
          }
        },
      })),
      {
        name: 'app-settings', // имя для localStorage
        partialize: (state) => ({
          theme: state.theme,
          language: state.language,
          soundOn: state.soundOn,
        }),
      }
    ),
    {
      name: 'app-settings',
    }
  )
);

// Инициализация темы при загрузке
if (typeof window !== 'undefined') {
  const currentTheme = settingsStore.getState().theme;
  document.documentElement.setAttribute('data-theme', currentTheme);
  // Синхронизация с ThemeManager
  getThemeManager().setTheme(currentTheme, false);
}

// Вспомогательные функции
export const getSettings = () => settingsStore.getState();
export const subscribeToSettings = (
  selector: (state: SettingsStore) => any,
  callback: (value: any) => void
) => {
  return settingsStore.subscribe(selector, callback);
};
