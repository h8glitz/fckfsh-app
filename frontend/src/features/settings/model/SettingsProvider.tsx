import React from 'react';
import { SettingsContext, useSettingsStore } from './useSettings';

interface SettingsProviderProps {
  children: React.ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const settingsStore = useSettingsStore();

  return (
    <SettingsContext.Provider value={settingsStore}>
      {children}
    </SettingsContext.Provider>
  );
};