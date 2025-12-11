// Типы для управления 3D моделями

export interface ModelData {
  meshes?: any; // BABYLON.AbstractMesh[]
  skeletons?: any; // BABYLON.Skeleton[]
  scene?: any; // BABYLON.Scene
  animationGroups?: any; // BABYLON.AnimationGroup[]
  loaded: boolean;
  error?: Error | null;
}

export interface AvatarData extends ModelData {
  // Дополнительные поля специфичные для аватара
}

export interface ModelsState {
  // Загруженные модели по пути
  loadedModels: Record<string, ModelData>;

  // Данные аватара
  avatarData: AvatarData;

  // Состояние загрузки
  initialLoadComplete: boolean;

  // Флаг готовности 3D сцены (Babylon.js инициализирован + Scene.glb загружен)
  sceneReady: boolean;

  // Загружаемые модели
  loadingModels: Set<string>;
}

export interface ModelLoadOptions {
  forceReload?: boolean;
  onProgress?: (progress: number) => void;
  onError?: (error: Error) => void;
}
