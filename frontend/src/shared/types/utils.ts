// Типы для утилит i18n
export interface TranslationFunction {
  (key: string): string;
  language: string;
}

// Типы для Telegram пользователя
export interface TelegramUser {
  id: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  languageCode?: string;
  isPremium?: boolean;
}

// Расширенные методы Telegram WebApp
declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready: () => void;
        expand: () => void;
        close: () => void;
        showAlert: (message: string) => void;
        showConfirm: (message: string) => void;
        copyText: (text: string) => void;
        initData: string;
        initDataUnsafe: {
          query_id?: string;
          user?: TelegramUser;
          auth_date?: number;
          hash?: string;
        };
        version: string;
        platform: string;
        colorScheme: 'light' | 'dark';
        themeParams: Record<string, string>;
        isExpanded: boolean;
        viewportHeight: number;
        viewportStableHeight: number;
        MainButton: any;
        BackButton: any;
        openLink: (url: string) => void;
        openTelegramLink: (url: string) => void;
        openInvoice: (url: string, callback?: (status: string) => void) => void;
        // Расширенные методы
        showPopup: (params: {
          title: string;
          message: string;
          buttons: Array<{ type?: string; id?: string; text?: string }>;
        }, callback?: (buttonId: string) => void) => void;
        disableVerticalSwipes: (disabled: boolean) => void;
      };
    };
  }
}