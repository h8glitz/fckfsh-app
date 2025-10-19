import { useRef, useEffect, useState } from 'react';
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import { useModels } from '@/features/3d-models';
import { useAuth } from '@/features/auth';
import type { SceneRefs, LightSettings, AvatarState, EquippedMeshes } from './types';
import { SAVED_CAMERA_POSITION } from './types';
import type { UserItemService } from '@/shared/types/api';
// @ts-ignore - временно игнорируем ошибку до полной типизации API
import { userItemService } from '@/services/api';

// Функция для применения освещения ко всем мешам
const applyLightToAllMeshes = (scene: BABYLON.Scene) => {
  if (!scene) return;

  scene.meshes.forEach((mesh) => {
    if (mesh.material && mesh.material instanceof BABYLON.StandardMaterial) {
      const material = mesh.material as BABYLON.StandardMaterial;
      material.diffuseColor = material.diffuseColor || new BABYLON.Color3(1, 1, 1);
      material.specularColor = material.specularColor || new BABYLON.Color3(1, 1, 1);
      material.emissiveColor = material.emissiveColor || new BABYLON.Color3(0, 0, 0);
      material.ambientColor = material.ambientColor || new BABYLON.Color3(0, 0, 0);

      if (material.needAlphaBlending() && material.alpha < 1.0) {
        material.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
      }
    }

    mesh.receiveShadows = true;
  });
};

export const useHomeScene = (canvasRef: React.RefObject<HTMLCanvasElement | null>) => {
  const sceneRefs = useRef<SceneRefs>({
    scene: null,
    camera: null,
    engine: null,
    hemisphericLight: null,
    pointLight: null,
  });

  const [avatarState, setAvatarState] = useState<AvatarState>({
    meshes: [],
    skeleton: null,
  });

  const [equippedMeshes, setEquippedMeshes] = useState<EquippedMeshes>({});
  const [lightSettings, setLightSettings] = useState<LightSettings>(() => {
    try {
      const savedSettings = localStorage.getItem('lightSettings');
      if (savedSettings) {
        return JSON.parse(savedSettings);
      }
    } catch (error) {
      console.error('Ошибка загрузки настроек света:', error);
    }
    return {
      hemisphericIntensity: 0.7,
      pointIntensity: 0.5,
      pointPositionY: 5,
      ambientColor: '#ffffff',
    };
  });

  const { initialLoadComplete } = useModels();
  const { user } = useAuth();

  // Функция для принудительной установки камеры в дефолтное положение
  const applyDefaultCameraPosition = () => {
    if (sceneRefs.current.camera) {
      const camera = sceneRefs.current.camera;
      camera.alpha = SAVED_CAMERA_POSITION.alpha;
      camera.beta = SAVED_CAMERA_POSITION.beta;
      camera.radius = SAVED_CAMERA_POSITION.radius;

      const target = SAVED_CAMERA_POSITION.target;
      camera.setTarget(new BABYLON.Vector3(target.x, target.y, target.z));
    }
  };

  // Функция для обновления освещения
  const updateSceneLighting = () => {
    if (sceneRefs.current.scene) {
      applyLightToAllMeshes(sceneRefs.current.scene);
    }
  };

  // Обновление настроек света
  const updateLightSettings = (key: keyof LightSettings, value: number | string) => {
    setLightSettings((prev) => ({
      ...prev,
      [key]: value,
    }));

    localStorage.setItem(
      'lightSettings',
      JSON.stringify({
        ...lightSettings,
        [key]: value,
      })
    );

    updateSceneLighting();
  };

  // Функция для надевания модели 3D на аватар
  const handleEquipItem = (slot: string, model3dPath: string | null) => {
    const scene = sceneRefs.current.scene;
    if (!scene) return;

    // Удаляем предыдущие модели для слота
    if (equippedMeshes[slot]) {
      equippedMeshes[slot].forEach((mesh) => mesh.dispose());
    }

    // Если путь к модели не передан, очищаем слот и выходим
    if (!model3dPath) {
      setEquippedMeshes((prev) => ({ ...prev, [slot]: [] }));
      return;
    }

    // Определяем полный URL к модели
    let modelUrl = model3dPath;
    if (!/^https?:\/\//.test(modelUrl)) {
      modelUrl = window.location.origin + model3dPath;
    }

    // Загружаем новую модель
    BABYLON.SceneLoader.ImportMesh(
      '',
      '',
      modelUrl,
      scene,
      (meshes) => {
        meshes.forEach((mesh) => {
          if (avatarState.meshes[0]) mesh.parent = avatarState.meshes[0];
          if (avatarState.skeleton) mesh.skeleton = avatarState.skeleton;

          if (mesh.material && mesh.material instanceof BABYLON.StandardMaterial) {
            const material = mesh.material as BABYLON.StandardMaterial;
            material.diffuseColor = material.diffuseColor || new BABYLON.Color3(1, 1, 1);
            material.specularColor = material.specularColor || new BABYLON.Color3(0.2, 0.2, 0.2);
            material.emissiveColor = material.emissiveColor || new BABYLON.Color3(0, 0, 0);
            mesh.receiveShadows = true;
          }
        });

        setEquippedMeshes((prev) => ({ ...prev, [slot]: meshes }));
        updateSceneLighting();
      },
      null,
      (scene, message) => {
        console.error('Ошибка загрузки модели:', message);
      }
    );
  };

  // Инициализация сцены
  useEffect(() => {
    if (!initialLoadComplete || !canvasRef.current) {
      return;
    }

    const engine = new BABYLON.Engine(canvasRef.current, true);
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);

    sceneRefs.current.scene = scene;
    sceneRefs.current.engine = engine;

    // Создаем камеру
    const camera = new BABYLON.ArcRotateCamera(
      'Camera',
      SAVED_CAMERA_POSITION.alpha,
      SAVED_CAMERA_POSITION.beta,
      SAVED_CAMERA_POSITION.radius,
      new BABYLON.Vector3(
        SAVED_CAMERA_POSITION.target.x,
        SAVED_CAMERA_POSITION.target.y,
        SAVED_CAMERA_POSITION.target.z
      ),
      scene
    );
    sceneRefs.current.camera = camera;

    camera.attachControl(canvasRef.current, true);
    camera.minZ = 0.1;
    camera.wheelDeltaPercentage = 0.01;
    camera.upperRadiusLimit = SAVED_CAMERA_POSITION.radius;
    camera.lowerRadiusLimit = SAVED_CAMERA_POSITION.radius;
    camera.useBouncingBehavior = false;
    camera.panningSensibility = 0;
    camera.upperBetaLimit = 1.86;
    camera.lowerBetaLimit = 0.1;

    setTimeout(() => applyDefaultCameraPosition(), 100);

    // Создание освещения
    const hemisphericLight = new BABYLON.HemisphericLight(
      'light',
      new BABYLON.Vector3(0, 1, 0),
      scene
    );
    sceneRefs.current.hemisphericLight = hemisphericLight;

    // Async function для загрузки Scene.glb
    (async () => {
      try {
        // Получаем Scene.glb URL из S3
        const { preloadService } = await import('@/services/api');
        const sceneUrl = await preloadService.getSceneUrl();

        console.log('[Scene.glb] Got URL from preloadService:', sceneUrl);

        // Проверяем что URL не пустой
        if (!sceneUrl || sceneUrl === '' || sceneUrl === 'undefined') {
          console.error('[Scene.glb] ERROR: sceneUrl is empty or invalid!', sceneUrl);
          return;
        }

        console.log('[Scene.glb] Starting to load from URL:', sceneUrl);

        // Загрузка модели аватара - используем полный URL напрямую
        BABYLON.SceneLoader.ImportMesh(
          '',
          '', // basePath пустой - используем полный URL в fileName
          sceneUrl, // Полный URL (может быть pre-signed URL из S3 или локальный путь)
          scene,
          (meshes, particleSystems, skeletons) => {
            setAvatarState({
              meshes,
              skeleton: skeletons && skeletons.length > 0 ? skeletons[0] : null,
            });

            setTimeout(() => applyDefaultCameraPosition(), 200);

            scene.createDefaultEnvironment({
              createGround: false,
              createSkybox: false,
            });

            const pointLight = new BABYLON.PointLight(
              'pointLight',
              new BABYLON.Vector3(0, 5, 0),
              scene
            );
            sceneRefs.current.pointLight = pointLight;

            applyLightToAllMeshes(scene);

            // Загрузка экипированных предметов
            if (user?.id) {
              userItemService
                .getUserEquippedItems(user.id)
                .then((result: any) => {
                  const itemsBySlot = result.equippedItems;
                  Object.entries(itemsBySlot).forEach(([slot, items]) => {
                    if (Array.isArray(items)) {
                      items.forEach((item) => {
                        const modelPath = item.model3d;
                        handleEquipItem(slot, modelPath);
                      });
                    }
                  });
                })
                .catch((err: Error) =>
                  console.error('Ошибка загрузки экипированных предметов:', err)
                );
            }
          },
          null,
          (scene, message) => {
            console.error('[Scene.glb] BABYLON.SceneLoader error:', message);
          }
        );
      } catch (error) {
        console.error('[Scene.glb] Failed to load:', error);
      }
    })(); // End of async IIFE

    setTimeout(() => applyDefaultCameraPosition(), 500);

    engine.runRenderLoop(() => {
      scene.render();
    });

    const handleResize = () => {
      engine.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (engine) {
        engine.stopRenderLoop();
        setTimeout(() => {
          scene.dispose();
          engine.dispose();
        }, 0);
      }
    };
  }, [initialLoadComplete, user?.id]);

  // Обновление света при изменении настроек
  useEffect(() => {
    const { hemisphericLight, pointLight } = sceneRefs.current;

    if (hemisphericLight && pointLight) {
      hemisphericLight.intensity = lightSettings.hemisphericIntensity || 0.7;
      if (lightSettings.ambientColor) {
        hemisphericLight.diffuse = BABYLON.Color3.FromHexString(lightSettings.ambientColor);
        hemisphericLight.groundColor = BABYLON.Color3.FromHexString(
          lightSettings.ambientColor
        ).scale(0.5);
        hemisphericLight.specular = BABYLON.Color3.FromHexString(lightSettings.ambientColor).scale(
          0.7
        );
      }
      pointLight.intensity = lightSettings.pointIntensity || 0.5;
      pointLight.position.y = lightSettings.pointPositionY || 5;
      updateSceneLighting();
    }
  }, [lightSettings]);

  return {
    sceneRefs: sceneRefs.current,
    avatarState,
    equippedMeshes,
    lightSettings,
    updateLightSettings,
    handleEquipItem,
  };
};
