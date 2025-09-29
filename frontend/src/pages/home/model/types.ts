import * as BABYLON from '@babylonjs/core';

// Типы для 3D сцены
export interface SceneRefs {
  scene: BABYLON.Scene | null;
  camera: BABYLON.ArcRotateCamera | null;
  engine: BABYLON.Engine | null;
  hemisphericLight: BABYLON.HemisphericLight | null;
  pointLight: BABYLON.PointLight | null;
}

// Типы для настроек освещения
export interface LightSettings {
  hemisphericIntensity: number;
  pointIntensity: number;
  pointPositionY: number;
  ambientColor: string;
}

// Типы для состояния UI
export interface UIState {
  showOverlay: boolean;
  showSettings: boolean;
  showInventory: boolean;
  showWardrobe: boolean;
  showAvatar: boolean;
  showLighting: boolean;
  showModalWindow: boolean;
}

// Типы для награды
export interface RewardState {
  canClaim: boolean;
  nextRewardTime: number | null;
  rewardTimer: string;
  claimLoading: boolean;
}

// Типы для валюты
export interface CurrencyState {
  coins: number;
  donateCoins: number;
  isLoading: boolean;
}

// Типы для аватара
export interface AvatarState {
  meshes: BABYLON.AbstractMesh[];
  skeleton: BABYLON.Skeleton | null;
}

// Типы для экипированных предметов
export interface EquippedMeshes {
  [slot: string]: BABYLON.AbstractMesh[];
}

// Константы камеры
export const SAVED_CAMERA_POSITION = {
  alpha: 1.53,
  beta: 1.59,
  radius: 4.28,
  target: { x: 0, y: 1, z: 0 }
};