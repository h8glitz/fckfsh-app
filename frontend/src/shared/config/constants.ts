// App constants
export const APP_NAME = 'FCK FASHION';
export const DEFAULT_LANGUAGE = 'ru';
export const SUPPORTED_LANGUAGES = ['ru', 'en'] as const;

// Storage keys
export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'user_data',
  LANGUAGE: 'app_language',
  THEME: 'app_theme',
  LIGHT_SETTINGS: 'lightSettings',
  MODEL_LOADING_STATE: 'modelLoadingState',
} as const;

// Telegram Bot configuration
export const TELEGRAM_CONFIG = {
  BOT_USERNAME: import.meta.env?.VITE_TELEGRAM_BOT_USERNAME || '',
  APP_NAME: import.meta.env?.VITE_TELEGRAM_APP_NAME || '',
} as const;

// 3D Scene configuration
export const SCENE_CONFIG = {
  CAMERA_POSITION: {
    alpha: 1.53,
    beta: 1.59,
    radius: 4.28,
    target: { x: 0, y: 1, z: 0 }
  },
  LIGHT_SETTINGS: {
    hemisphericIntensity: 0.7,
    pointIntensity: 0.5,
    pointPositionY: 5,
    ambientColor: '#ffffff'
  }
} as const;

// Game configuration  
export const GAME_CONFIG = {
  COOLDOWN_CHECK_INTERVAL: 1000, // 1 second
  REWARD_CHECK_INTERVAL: 15000, // 15 seconds
} as const;

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];