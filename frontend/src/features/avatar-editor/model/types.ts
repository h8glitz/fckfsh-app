export interface AvatarItem {
  id: string;
  type: 'head' | 'chest' | 'legs' | 'feet' | 'face' | 'back';
  model3d: string;
  texture?: string;
  position?: { x: number; y: number; z: number };
  rotation?: { x: number; y: number; z: number };
  scale?: { x: number; y: number; z: number };
}

export interface AvatarProps {
  items?: AvatarItem[];
  onReady?: () => void;
  onError?: (error: Error) => void;
  width?: number;
  height?: number;
  enableRotation?: boolean;
  enableZoom?: boolean;
}

export interface AvatarState {
  isLoading: boolean;
  error: string | null;
  equippedItems: Record<string, AvatarItem | null>;
  scene: any; // Babylon.js Scene
  engine: any; // Babylon.js Engine
  camera: any; // Babylon.js Camera
  avatarMesh: any; // Babylon.js Mesh
  isReady: boolean;
}

export interface AvatarActions {
  equipItem: (slot: string, item: AvatarItem | null) => void;
  unequipItem: (slot: string) => void;
  updateItemPosition: (slot: string, position: { x: number; y: number; z: number }) => void;
  updateItemRotation: (slot: string, rotation: { x: number; y: number; z: number }) => void;
  updateItemScale: (slot: string, scale: { x: number; y: number; z: number }) => void;
  resetCamera: () => void;
  takeScreenshot: () => Promise<string>;
  dispose: () => void;
}