import React, { createContext, useState, useContext, useCallback } from 'react';
import * as BABYLON from '@babylonjs/core';

// Создаём контекст для хранения загруженных 3D-моделей
const ModelContext = createContext();

// Хук для использования контекста в компонентах
export const useModels = () => useContext(ModelContext);

export const ModelProvider = ({ children }) => {
  // Состояние для хранения загруженных моделей
  const [loadedModels, setLoadedModels] = useState({});
  const [avatarData, setAvatarData] = useState({
    meshes: null,
    skeletons: null,
    scene: null,
    loaded: false
  });
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);
  
  // Функция для добавления загруженной модели в хранилище
  const addLoadedModel = useCallback((modelPath, modelData) => {
    setLoadedModels(prev => ({
      ...prev,
      [modelPath]: modelData
    }));
  }, []);

  // Функция для проверки наличия модели в хранилище
  const hasLoadedModel = useCallback((modelPath) => {
    return !!loadedModels[modelPath];
  }, [loadedModels]);

  // Функция для получения загруженной модели
  const getLoadedModel = useCallback((modelPath) => {
    return loadedModels[modelPath];
  }, [loadedModels]);

  // Функция для сохранения данных аватара
  const setAvatarModelData = useCallback((meshes, skeletons, scene) => {
    setAvatarData({
      meshes,
      skeletons,
      scene,
      loaded: true
    });
  }, []);

  // Функция для завершения начальной загрузки
  const completeInitialLoad = useCallback(() => {
    setInitialLoadComplete(true);
  }, []);

  // Экспортируемое значение контекста
  const contextValue = {
    loadedModels,
    addLoadedModel,
    hasLoadedModel,
    getLoadedModel,
    avatarData,
    setAvatarModelData,
    initialLoadComplete,
    completeInitialLoad
  };

  return (
    <ModelContext.Provider value={contextValue}>
      {children}
    </ModelContext.Provider>
  );
};

export default ModelContext; 