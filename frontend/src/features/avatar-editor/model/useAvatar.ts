import { useState, useEffect, useCallback, useRef } from 'react';
import * as BABYLON from '@babylonjs/core';
import { AvatarState, AvatarItem } from './types';

export const useAvatar = (canvasRef: React.RefObject<HTMLCanvasElement>) => {
  const [state, setState] = useState<AvatarState>({
    isLoading: true,
    error: null,
    equippedItems: {},
    scene: null,
    engine: null,
    camera: null,
    avatarMesh: null,
    isReady: false,
  });

  const itemMeshes = useRef<Record<string, BABYLON.AbstractMesh>>({});

  // Инициализация 3D сцены
  const initializeScene = useCallback(async () => {
    if (!canvasRef.current) return;

    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));

      // Создаем движок и сцену
      const engine = new BABYLON.Engine(canvasRef.current, true);
      const scene = new BABYLON.Scene(engine);
      
      // Настраиваем камеру
      const camera = new BABYLON.ArcRotateCamera(
        'camera',
        Math.PI / 2,
        Math.PI / 2,
        3,
        new BABYLON.Vector3(0, 1, 0),
        scene
      );
      camera.attachControl(canvasRef.current, true);
      camera.lowerRadiusLimit = 1.5;
      camera.upperRadiusLimit = 5;
      
      // Добавляем освещение
      const light = new BABYLON.HemisphericLight(
        'light',
        new BABYLON.Vector3(0, 1, 0),
        scene
      );
      light.intensity = 1.2;

      // Загружаем базовую модель аватара
      // TODO: Загрузить реальную модель
      const avatarMesh = BABYLON.MeshBuilder.CreateCylinder('avatar', {
        height: 1.8,
        diameter: 0.5,
      }, scene);
      avatarMesh.position.y = 0.9;

      // Запускаем рендеринг
      engine.runRenderLoop(() => {
        scene.render();
      });

      // Обработка изменения размера
      window.addEventListener('resize', () => {
        engine.resize();
      });

      setState(prev => ({
        ...prev,
        isLoading: false,
        isReady: true,
        engine,
        scene,
        camera,
        avatarMesh,
      }));
    } catch (error) {
      console.error('Ошибка инициализации 3D сцены:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось инициализировать 3D сцену',
      }));
    }
  }, [canvasRef]);

  // Экипировка предмета
  const equipItem = useCallback(async (slot: string, item: AvatarItem | null) => {
    if (!state.scene || !state.avatarMesh) return;

    // Удаляем старый предмет
    if (itemMeshes.current[slot]) {
      itemMeshes.current[slot].dispose();
      delete itemMeshes.current[slot];
    }

    if (!item) {
      setState(prev => ({
        ...prev,
        equippedItems: {
          ...prev.equippedItems,
          [slot]: null,
        },
      }));
      return;
    }

    try {
      // Загружаем новую модель
      const result = await BABYLON.SceneLoader.ImportMeshAsync(
        '',
        '',
        item.model3d,
        state.scene
      );
      
      const mesh = result.meshes[0];
      mesh.parent = state.avatarMesh;
      
      // Применяем позицию, поворот и масштаб
      if (item.position) {
        mesh.position = new BABYLON.Vector3(
          item.position.x,
          item.position.y,
          item.position.z
        );
      }
      
      if (item.rotation) {
        mesh.rotation = new BABYLON.Vector3(
          item.rotation.x,
          item.rotation.y,
          item.rotation.z
        );
      }
      
      if (item.scale) {
        mesh.scaling = new BABYLON.Vector3(
          item.scale.x,
          item.scale.y,
          item.scale.z
        );
      }

      itemMeshes.current[slot] = mesh;
      
      setState(prev => ({
        ...prev,
        equippedItems: {
          ...prev.equippedItems,
          [slot]: item,
        },
      }));
    } catch (error) {
      console.error('Ошибка загрузки модели:', error);
      setState(prev => ({
        ...prev,
        error: 'Не удалось загрузить модель предмета',
      }));
    }
  }, [state.scene, state.avatarMesh]);

  // Снятие предмета
  const unequipItem = useCallback((slot: string) => {
    equipItem(slot, null);
  }, [equipItem]);

  // Сброс камеры
  const resetCamera = useCallback(() => {
    if (!state.camera) return;
    
    state.camera.alpha = Math.PI / 2;
    state.camera.beta = Math.PI / 2;
    state.camera.radius = 3;
  }, [state.camera]);

  // Создание скриншота
  const takeScreenshot = useCallback(async (): Promise<string> => {
    if (!state.engine) {
      throw new Error('Engine not initialized');
    }
    
    return new Promise((resolve) => {
      BABYLON.Tools.CreateScreenshot(
        state.engine,
        state.camera,
        { width: 1024, height: 1024 },
        (data) => resolve(data)
      );
    });
  }, [state.engine, state.camera]);

  // Очистка ресурсов
  const dispose = useCallback(() => {
    if (state.engine) {
      state.engine.dispose();
    }
    
    Object.values(itemMeshes.current).forEach(mesh => {
      mesh.dispose();
    });
    
    itemMeshes.current = {};
  }, [state.engine]);

  // Инициализация при монтировании
  useEffect(() => {
    initializeScene();
    
    return () => {
      dispose();
    };
  }, [canvasRef]);

  return {
    ...state,
    
    // Actions
    equipItem,
    unequipItem,
    resetCamera,
    takeScreenshot,
    dispose,
  };
};