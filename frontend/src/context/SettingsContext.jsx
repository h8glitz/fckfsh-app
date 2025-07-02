import { createContext, useContext, useState } from 'react';

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [theme, setTheme] = useState('light'); // 'light' | 'dark'
  const [language, setLanguage] = useState('ru'); // 'ru' | 'en'
  const [soundOn, setSoundOn] = useState(true);

  return (
    <SettingsContext.Provider
      value={{ theme, setTheme, language, setLanguage, soundOn, setSoundOn }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => useContext(SettingsContext);
