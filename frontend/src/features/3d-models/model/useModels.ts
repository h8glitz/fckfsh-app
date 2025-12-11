import { useCallback } from 'react';
import { useStore } from 'zustand';
import { modelsStore, loadModel } from './modelsStore';
import { ModelData, ModelLoadOptions } from './types';

export function useModels() {
  const store = useStore(modelsStore);

  // Обертка для загрузки модели с опциями
  const loadModelWithOptions = useCallback(
    async (
      modelPath: string,
      loadFunction: () => Promise<ModelData>,
      options?: ModelLoadOptions
    ) => {
      return loadModel(modelPath, loadFunction, options);
    },
    []
  );

  return {
    // Данные
    loadedModels: store.loadedModels,
    avatarData: store.avatarData,
    initialLoadComplete: store.initialLoadComplete,
    sceneReady: store.sceneReady,

    // Методы для работы с моделями
    addLoadedModel: store.addLoadedModel,
    hasLoadedModel: store.hasLoadedModel,
    getLoadedModel: store.getLoadedModel,
    loadModel: loadModelWithOptions,

    // Методы для работы с аватаром
    setAvatarModelData: store.setAvatarModelData,
    clearAvatarData: store.clearAvatarData,

    // Управление состоянием загрузки
    completeInitialLoad: store.completeInitialLoad,
    setSceneReady: store.setSceneReady,
    isModelLoading: store.isModelLoading,

    // Очистка данных
    clearModel: store.clearModel,
    clearAllModels: store.clearAllModels,
    reset: store.reset,
  };
}
