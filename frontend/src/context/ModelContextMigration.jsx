import React, { createContext, useContext } from 'react';
import { useModels } from '@/features/3d-models';

// Сохраняем оригинальный контекст для обратной совместимости
const ModelContext = createContext();

// Хук для использования контекста в компонентах
const useModelsLegacy = () => {
  const context = useContext(ModelContext);
  if (!context) {
    throw new Error('useModels должен использоваться внутри ModelProvider');
  }
  return context;
};

// Новый провайдер, который использует новую систему управления моделями
export const ModelProvider = ({ children }) => {
  const models = useModels();
  
  // Адаптируем API для обратной совместимости
  const contextValue = {
    // Состояние
    loadedModels: models.loadedModels,
    avatarData: models.avatarData,
    initialLoadComplete: models.initialLoadComplete,
    
    // Методы (сохраняем оригинальные названия)
    addLoadedModel: models.addLoadedModel,
    hasLoadedModel: models.hasLoadedModel,
    getLoadedModel: models.getLoadedModel,
    setAvatarModelData: models.setAvatarModelData,
    completeInitialLoad: models.completeInitialLoad,
  };
  
  return (
    <ModelContext.Provider value={contextValue}>
      {children}
    </ModelContext.Provider>
  );
};

// Экспортируем контекст для компонентов, которые используют его напрямую
export default ModelContext;

// Экспортируем хук с оригинальным именем
export { useModelsLegacy as useModels };