import { createContext, useContext, useState, useEffect } from 'react';
import { getToken, subscribeToTokenChanges } from '../services/tokenService';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [theme, setTheme] = useState('light'); // 'light' | 'dark'
  const [authToken, setAuthToken] = useState(getToken());

  // Determine language from Telegram initData (user.language_code)
  const [tgLang, setTgLang] = useState('');
  const [tgUserId, setTgUserId] = useState('');
  useEffect(() => {
    const initData = window.Telegram?.WebApp?.initDataUnsafe;
    if (initData) {
      const code = (initData.language_code || initData.user?.language_code || '').toString().toLowerCase();
      const userId = (initData.user?.id || '').toString();
      if (code) {
        console.log('🔎 Detected Telegram language_code:', code);
        setTgLang(code);
      } else {
        console.warn('Telegram language_code not found in initData');
      }
      if (userId) {
        setTgUserId(userId);
        console.log('🔎 Detected Telegram user id:', userId);
      }
    } else {
      console.warn('Telegram WebApp initData not available yet');
    }
  }, []);
  // Base language – берём из браузера, а при наличии tgLang переопределяем
  const storedLang = (() => {
    try { return localStorage.getItem('appLanguage'); } catch (_) { return null; }
  })();
  const defaultLanguage = storedLang || (tgLang
    ? (tgLang === 'ru' ? 'ru' : 'en')
    : (navigator.language?.startsWith('ru') ? 'ru' : 'en'));
  // tgUserId is now managed via state (setTgUserId)
  const [language, setLanguage] = useState(defaultLanguage); // 'ru' | 'en'
  // Helper to persist language immediately when changed via UI
  const setLanguagePersist = (lang) => {
    try { localStorage.setItem('appLanguage', lang); } catch (_) {}
    setLanguage(lang);
  };

  // Persist language selection to localStorage
  useEffect(() => {
    try { localStorage.setItem('appLanguage', language); } catch (_) {}
  }, [language]);
  // При получении tgLang (может появиться после инициализации WebApp) переустанавливаем язык
  useEffect(() => {
    // Проверяем, есть ли уже сохранённый язык в localStorage
    const hasStored = (() => {
      try { return !!localStorage.getItem('appLanguage'); } catch (_) { return false; }
    })();
    if (tgLang && !hasStored) {
      const tgDetected = tgLang === 'ru' ? 'ru' : 'en';
      if (tgDetected !== language) {
        console.log('🔁 Переключаем язык на Telegram language_code:', tgDetected);
        setLanguage(tgDetected);
      }
    }
  }, [tgLang]);
  const [soundOn, setSoundOn] = useState(true);

  // Listen for token changes (e.g., after login) and update authToken
  useEffect(() => {
    const unsubscribe = subscribeToTokenChanges((newToken) => {
      setAuthToken(newToken);
    });
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Fetch persisted language from backend when we have a token
  useEffect(() => {
    if (!authToken) return;
    fetch('/api/telegram/language', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      }
    })
      .then(res => {
        if (!res.ok) {
          console.warn('Could not fetch persisted language, status:', res.status);
          return null;
        }
        return res.json();
      })
      .then(data => {
        if (data && data.language && data.language !== language) {
          console.log('🔁 Loaded persisted language from backend:', data.language);
          setLanguage(data.language);
        }
      })
      .catch(err => {
        console.error('❌ Error fetching persisted language:', err);
      });
  }, [authToken]);

  // Send selected language to backend for persistence
  useEffect(() => {
    if (language) {
      const token = authToken;
      console.log('📤 Sending language to backend:', language, 'with token', token ? 'present' : 'absent');
      fetch('/api/telegram/language', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ language, telegramId: tgUserId })
      })
        .then(res => {
          console.log('🔁 Language update response status:', res.status);
          return res.json();
        })
        .then(data => {
          console.log('✅ Language update response data:', data);
        })
        .catch(err => {
          console.error('❌ Error sending language to backend:', err);
        });
    }
  }, [language, authToken]);

  return (
    <SettingsContext.Provider
      value={{ theme, setTheme, language, setLanguage: setLanguagePersist, soundOn, setSoundOn }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
