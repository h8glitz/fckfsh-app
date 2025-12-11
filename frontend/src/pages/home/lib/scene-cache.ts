/**
 * 3D Scene Caching
 * 
 * Caches Babylon.js scene state for instant restoration.
 * 
 * @see specs/008-app-state-caching/research.md - 3D Scene Caching
 */

import * as BABYLON from '@babylonjs/core';
import { CacheManager } from '@/shared/lib/cache/CacheManager';

/**
 * Scene State Type
 * 
 * Serialized scene state for caching.
 */
interface SceneState {
  cameraPosition: { x: number; y: number; z: number };
  cameraTarget: { x: number; y: number; z: number };
  avatarRotation: { x: number; y: number; z: number };
  wornItemIds: string[];
  // Full lighting settings (not just intensity)
  lighting: {
    hemisphericIntensity: number;
    hemisphericDiffuse?: { r: number; g: number; b: number };
    hemisphericGroundColor?: { r: number; g: number; b: number };
    hemisphericSpecular?: { r: number; g: number; b: number };
    pointIntensity: number;
    pointPositionY: number;
    ambientColor?: string;
  };
  timestamp: number;
}

/**
 * Save Scene State
 * 
 * Serializes and caches current scene state INCLUDING FULL LIGHTING SETTINGS.
 * 
 * @param scene - Babylon.js scene
 * @returns Promise resolving when saved
 * 
 * @example
 * ```ts
 * // Save on avatar change or unmount
 * await saveSceneState(scene);
 * ```
 */
export async function saveSceneState(scene: BABYLON.Scene): Promise<void> {
  try {
    // Get light references (ВСЕГДА доступны, независимо от аватара)
    const hemisphericLight = scene.lights.find(
      (light) => light instanceof BABYLON.HemisphericLight
    ) as BABYLON.HemisphericLight | undefined;
    
    const pointLight = scene.lights.find(
      (light) => light instanceof BABYLON.PointLight
    ) as BABYLON.PointLight | undefined;

    // Load lightSettings from localStorage for additional parameters
    const storedLightSettings = localStorage.getItem('lightSettings');
    const lightSettings = storedLightSettings ? JSON.parse(storedLightSettings) : {};

    // КРИТИЧЕСКИ ВАЖНО: Сохраняем освещение СИНХРОННО в localStorage
    // ЭТО РАБОТАЕТ ВСЕГДА, даже если аватар/камера не загружены!
    const lightSettingsForLocalStorage = {
      hemisphericIntensity: hemisphericLight?.intensity ?? lightSettings.hemisphericIntensity ?? 0.7,
      pointIntensity: pointLight?.intensity ?? lightSettings.pointIntensity ?? 0.5,
      pointPositionY: pointLight?.position.y ?? lightSettings.pointPositionY ?? 5,
      ambientColor: hemisphericLight?.diffuse?.toHexString() ?? lightSettings.ambientColor,
    };
    localStorage.setItem('lightSettings', JSON.stringify(lightSettingsForLocalStorage));
    console.log('[scene-cache] ✅ Light settings saved to localStorage (sync):', lightSettingsForLocalStorage);

    // Проверяем наличие камеры и аватара для ПОЛНОГО сохранения
    const camera = scene.activeCamera as BABYLON.ArcRotateCamera;
    const avatar = scene.getMeshByName('avatar');
    
    if (!camera || !avatar) {
      console.warn('[scene-cache] ⚠️ Missing camera or avatar - saved lighting only (not full scene state)');
      return; // Освещение УЖЕ СОХРАНЕНО в localStorage ✅
    }

    // Полное состояние сцены (только если есть камера и аватар)
    const sceneState: SceneState = {
      cameraPosition: {
        x: camera.position.x,
        y: camera.position.y,
        z: camera.position.z,
      },
      cameraTarget: {
        x: camera.target.x,
        y: camera.target.y,
        z: camera.target.z,
      },
      avatarRotation: {
        x: avatar.rotation.x,
        y: avatar.rotation.y,
        z: avatar.rotation.z,
      },
      wornItemIds: getWornItemIds(scene),
      lighting: {
        // Сохраняем ВСЕ параметры освещения
        hemisphericIntensity: hemisphericLight?.intensity ?? lightSettings.hemisphericIntensity ?? 0.7,
        hemisphericDiffuse: hemisphericLight?.diffuse ? {
          r: hemisphericLight.diffuse.r,
          g: hemisphericLight.diffuse.g,
          b: hemisphericLight.diffuse.b,
        } : undefined,
        hemisphericGroundColor: hemisphericLight?.groundColor ? {
          r: hemisphericLight.groundColor.r,
          g: hemisphericLight.groundColor.g,
          b: hemisphericLight.groundColor.b,
        } : undefined,
        hemisphericSpecular: hemisphericLight?.specular ? {
          r: hemisphericLight.specular.r,
          g: hemisphericLight.specular.g,
          b: hemisphericLight.specular.b,
        } : undefined,
        pointIntensity: pointLight?.intensity ?? lightSettings.pointIntensity ?? 0.5,
        pointPositionY: pointLight?.position.y ?? lightSettings.pointPositionY ?? 5,
        ambientColor: lightSettings.ambientColor || undefined,
      },
      timestamp: Date.now(),
    };

    // Также сохраняем полное состояние в IndexedDB (асинхронно)
    const cacheManager = CacheManager.getInstance();
    // ВАЖНО: Ключ должен быть в формате {type}:{subtype}:{id}
    // где type - только буквы (не может начинаться с цифры)
    await cacheManager.set('scene:threed:state', sceneState, 'items');
    
    console.log('[scene-cache] ✅ Full scene state saved to IndexedDB:', sceneState.lighting);
  } catch (error) {
    console.error('[scene-cache] Failed to save scene state:', error);
  }
}

/**
 * Load Cached Scene
 * 
 * Restores scene from cached state INCLUDING FULL LIGHTING SETTINGS.
 * 
 * @param scene - Babylon.js scene
 * @returns Promise resolving to true if restored, false if no cache
 * 
 * @example
 * ```ts
 * // Load on mount
 * const restored = await loadCachedScene(scene);
 * if (restored) {
 *   console.log('Scene restored from cache with lighting');
 * }
 * ```
 */
export async function loadCachedScene(scene: BABYLON.Scene): Promise<boolean> {
  try {
    const cacheManager = CacheManager.getInstance();
    // ВАЖНО: Используем валидный ключ (scene:threed:state)
    const cached = await cacheManager.get<SceneState>('scene:threed:state');
    
    if (!cached) {
      return false; // Cache miss
    }

    const sceneState = cached.data;
    const camera = scene.activeCamera as BABYLON.ArcRotateCamera;
    const avatar = scene.getMeshByName('avatar');
    
    if (!camera || !avatar) {
      console.warn('[scene-cache] Missing camera or avatar, cannot restore');
      return false;
    }

    // Restore camera
    camera.position.set(
      sceneState.cameraPosition.x,
      sceneState.cameraPosition.y,
      sceneState.cameraPosition.z
    );
    camera.setTarget(
      new BABYLON.Vector3(
        sceneState.cameraTarget.x,
        sceneState.cameraTarget.y,
        sceneState.cameraTarget.z
      )
    );

    // Restore avatar rotation
    avatar.rotation.set(
      sceneState.avatarRotation.x,
      sceneState.avatarRotation.y,
      sceneState.avatarRotation.z
    );

    // Restore FULL lighting settings
    const hemisphericLight = scene.lights.find(
      (light) => light instanceof BABYLON.HemisphericLight
    ) as BABYLON.HemisphericLight | undefined;
    
    const pointLight = scene.lights.find(
      (light) => light instanceof BABYLON.PointLight
    ) as BABYLON.PointLight | undefined;

    if (sceneState.lighting) {
      // Restore hemispheric light
      if (hemisphericLight) {
        hemisphericLight.intensity = sceneState.lighting.hemisphericIntensity;
        
        if (sceneState.lighting.hemisphericDiffuse) {
          hemisphericLight.diffuse = new BABYLON.Color3(
            sceneState.lighting.hemisphericDiffuse.r,
            sceneState.lighting.hemisphericDiffuse.g,
            sceneState.lighting.hemisphericDiffuse.b
          );
        }
        
        if (sceneState.lighting.hemisphericGroundColor) {
          hemisphericLight.groundColor = new BABYLON.Color3(
            sceneState.lighting.hemisphericGroundColor.r,
            sceneState.lighting.hemisphericGroundColor.g,
            sceneState.lighting.hemisphericGroundColor.b
          );
        }
        
        if (sceneState.lighting.hemisphericSpecular) {
          hemisphericLight.specular = new BABYLON.Color3(
            sceneState.lighting.hemisphericSpecular.r,
            sceneState.lighting.hemisphericSpecular.g,
            sceneState.lighting.hemisphericSpecular.b
          );
        }
      }

      // Restore point light
      if (pointLight) {
        pointLight.intensity = sceneState.lighting.pointIntensity;
        pointLight.position.y = sceneState.lighting.pointPositionY;
      }

      // ВАЖНО: Синхронизируем localStorage с кэшем IndexedDB
      // (localStorage используется как primary source для настроек освещения)
      const updatedLightSettings = {
        hemisphericIntensity: sceneState.lighting.hemisphericIntensity,
        pointIntensity: sceneState.lighting.pointIntensity,
        pointPositionY: sceneState.lighting.pointPositionY,
        ambientColor: sceneState.lighting.ambientColor || '#ffffff',
      };
      localStorage.setItem('lightSettings', JSON.stringify(updatedLightSettings));

      console.log('[scene-cache] ✅ Full lighting restored from IndexedDB cache:', sceneState.lighting);
      console.log('[scene-cache] ✅ localStorage synchronized with cache');
    } else {
      console.warn('[scene-cache] ⚠️ No lighting data in cached scene state');
    }

    // Note: Worn items loaded separately via useCached3DModel()
    
    console.log('[scene-cache] Scene state fully restored');
    return true;
  } catch (error) {
    console.error('[scene-cache] Failed to load scene state:', error);
    return false;
  }
}

/**
 * Get Worn Item IDs
 * 
 * Extracts IDs of items currently worn by avatar.
 * 
 * @param scene - Babylon.js scene
 * @returns Array of item IDs
 */
function getWornItemIds(scene: BABYLON.Scene): string[] {
  const itemIds: string[] = [];
  
  // Find all meshes tagged as "worn-item"
  scene.meshes.forEach(mesh => {
    if (mesh.metadata?.isWornItem) {
      itemIds.push(mesh.metadata.itemId);
    }
  });
  
  return itemIds;
}

/**
 * Clear Scene Cache
 * 
 * Removes cached scene state.
 * 
 * @example
 * ```ts
 * await clearSceneCache(); // On avatar reset
 * ```
 */
export async function clearSceneCache(): Promise<void> {
  try {
    const cacheManager = CacheManager.getInstance();
    await cacheManager.delete('scene:threed:state');
    console.log('[scene-cache] Scene cache cleared');
  } catch (error) {
    console.error('[scene-cache] Failed to clear scene cache:', error);
  }
}
