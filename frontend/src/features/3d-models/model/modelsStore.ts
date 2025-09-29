import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import { ModelsState, ModelData, AvatarData, ModelLoadOptions } from './types';

interface ModelsStore extends ModelsState {
  // Методы для работы с моделями
  addLoadedModel: (modelPath: string, modelData: ModelData) => void;
  hasLoadedModel: (modelPath: string) => boolean;
  getLoadedModel: (modelPath: string) => ModelData | undefined;
  
  // Методы для работы с аватаром
  setAvatarModelData: (meshes: any, skeletons: any, scene: any) => void;
  clearAvatarData: () => void;
  
  // Управление состоянием загрузки
  completeInitialLoad: () => void;
  setModelLoading: (modelPath: string, loading: boolean) => void;
  isModelLoading: (modelPath: string) => boolean;
  
  // Очистка данных
  clearModel: (modelPath: string) => void;
  clearAllModels: () => void;
  reset: () => void;
}

const initialState: ModelsState = {
  loadedModels: {},
  avatarData: {
    meshes: null,
    skeletons: null,
    scene: null,
    loaded: false
  },
  initialLoadComplete: false,
  loadingModels: new Set()
};

export const modelsStore = create<ModelsStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      ...initialState,
      
      addLoadedModel: (modelPath, modelData) => {
        set(state => ({
          loadedModels: {
            ...state.loadedModels,
            [modelPath]: modelData
          }
        }));
      },
      
      hasLoadedModel: (modelPath) => {
        return !!get().loadedModels[modelPath];
      },
      
      getLoadedModel: (modelPath) => {
        return get().loadedModels[modelPath];
      },
      
      setAvatarModelData: (meshes, skeletons, scene) => {
        set({
          avatarData: {
            meshes,
            skeletons,
            scene,
            loaded: true
          }
        });
      },
      
      clearAvatarData: () => {
        set({
          avatarData: {
            meshes: null,
            skeletons: null,
            scene: null,
            loaded: false
          }
        });
      },
      
      completeInitialLoad: () => {
        set({ initialLoadComplete: true });
      },
      
      setModelLoading: (modelPath, loading) => {
        set(state => {
          const newLoadingModels = new Set(state.loadingModels);
          if (loading) {
            newLoadingModels.add(modelPath);
          } else {
            newLoadingModels.delete(modelPath);
          }
          return { loadingModels: newLoadingModels };
        });
      },
      
      isModelLoading: (modelPath) => {
        return get().loadingModels.has(modelPath);
      },
      
      clearModel: (modelPath) => {
        set(state => {
          const newLoadedModels = { ...state.loadedModels };
          delete newLoadedModels[modelPath];
          
          const newLoadingModels = new Set(state.loadingModels);
          newLoadingModels.delete(modelPath);
          
          return {
            loadedModels: newLoadedModels,
            loadingModels: newLoadingModels
          };
        });
      },
      
      clearAllModels: () => {
        set({
          loadedModels: {},
          loadingModels: new Set()
        });
      },
      
      reset: () => {
        set(initialState);
      }
    })),
    {
      name: '3d-models'
    }
  )
);

// Вспомогательные функции для работы с моделями
export const loadModel = async (
  modelPath: string,
  loadFunction: () => Promise<ModelData>,
  options?: ModelLoadOptions
): Promise<ModelData> => {
  const store = modelsStore.getState();
  
  // Проверяем, загружена ли модель
  if (!options?.forceReload && store.hasLoadedModel(modelPath)) {
    return store.getLoadedModel(modelPath)!;
  }
  
  // Проверяем, загружается ли модель сейчас
  if (store.isModelLoading(modelPath)) {
    // Ждем завершения загрузки
    return new Promise((resolve) => {
      const unsubscribe = modelsStore.subscribe(
        state => state.loadingModels,
        (loadingModels) => {
          if (!loadingModels.has(modelPath)) {
            unsubscribe();
            const model = store.getLoadedModel(modelPath);
            if (model) {
              resolve(model);
            }
          }
        }
      );
    });
  }
  
  // Начинаем загрузку
  store.setModelLoading(modelPath, true);
  
  try {
    const modelData = await loadFunction();
    store.addLoadedModel(modelPath, modelData);
    return modelData;
  } catch (error) {
    const errorData: ModelData = {
      loaded: false,
      error: error as Error
    };
    store.addLoadedModel(modelPath, errorData);
    throw error;
  } finally {
    store.setModelLoading(modelPath, false);
  }
};