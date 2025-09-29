import React from 'react';
import { DataContext, useDataStore } from './useData';

interface DataProviderProps {
  children: React.ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const dataStore = useDataStore();

  return (
    <DataContext.Provider value={dataStore}>
      {children}
    </DataContext.Provider>
  );
};