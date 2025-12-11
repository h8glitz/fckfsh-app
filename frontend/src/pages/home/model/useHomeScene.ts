import { useRef, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders/glTF';
import { useModels } from '@/features/3d-models';
import { useAuth } from '@/features/auth';
import type { SceneRefs, LightSettings, AvatarState, EquippedMeshes } from './types';
import { SAVED_CAMERA_POSITION } from './types';
// import type { UserItemService } from '@/shared/types/api';
// @ts-ignore - временно игнорируем ошибку до полной типизации API
import { userItemService } from '@/services/api';
import { sceneManager } from '@/services/sceneManager';
import { saveSceneState, loadCachedScene } from '../lib/scene-cache';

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
  const location = useLocation();
  const isHomePage = location.pathname === '/' || location.pathname === '/main';
  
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
  // Ref для хранения актуальных мешей (чтобы избежать проблем с замыканием в handleEquipItem)
  const equippedMeshesRef = useRef<EquippedMeshes>({});
  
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

  const { initialLoadComplete, setSceneReady } = useModels();
  const { user } = useAuth();
  // Используем ref вместо state чтобы флаг сохранялся при размонтировании
  const sceneInitializedRef = useRef(false);
  // Флаг завершения загрузки Scene.glb (аватара)
  const avatarLoadedRef = useRef(false);
  // ID пользователя, для которого уже загружена одежда
  const loadedEquipmentForUserRef = useRef<number | null>(null);

  // loadEquippedItems удалён - загрузка одежды теперь происходит синхронно с setSceneReady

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

  // Функция для надевания модели 3D на аватар (с Cache API)
  const handleEquipItem = async (slot: string, model3dPath: string | null) => {
    const scene = sceneRefs.current.scene;
    if (!scene) return;

    // Определяем полный URL к модели
    let modelUrl = model3dPath ? (!/^https?:\/\//.test(model3dPath) ? window.location.origin + model3dPath : model3dPath) : null;

    // Удаляем предыдущие модели для слота (используем ref для актуального значения!)
    const currentMeshes = equippedMeshesRef.current[slot];
    if (currentMeshes && currentMeshes.length > 0) {
      console.log(`[handleEquipItem] 🗑️ Удаляем старую одежду из слота ${slot}: ${currentMeshes.length} мешей`);
      currentMeshes.forEach((mesh) => {
        try {
          mesh.dispose();
        } catch (e) {
          console.warn(`[handleEquipItem] Ошибка при удалении меша:`, e);
        }
      });
    }

    // Если путь к модели не передан, очищаем слот и выходим
    if (!modelUrl) {
      equippedMeshesRef.current[slot] = [];
      setEquippedMeshes((prev) => ({ ...prev, [slot]: [] }));
      return;
    }

    try {
      console.log(`[handleEquipItem] 📥 Загружаем новую одежду для slot: ${slot}`);
      
      // Загружаем новую модель через sceneManager с Cache API
      const result = await sceneManager.loadModel(modelUrl);
      
      result.meshes.forEach((mesh: any) => {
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

      console.log(`[handleEquipItem] ✅ Equipped ${result.meshes.length} meshes to slot: ${slot}`);

      // Обновляем и ref и state
      equippedMeshesRef.current[slot] = result.meshes;
      setEquippedMeshes((prev) => ({ ...prev, [slot]: result.meshes }));
      updateSceneLighting();
    } catch (error) {
      console.error(`[EquipItem] ❌ Error loading model for slot ${slot}:`, error);
    }
  };

  // Инициализация сцены (ОДИН РАЗ при монтировании)
  useEffect(() => {
    if (!initialLoadComplete || !canvasRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const engine = new BABYLON.Engine(canvas, true, {
      preserveDrawingBuffer: true,
      stencil: true,
      doNotHandleContextLost: false, // Babylon.js будет обрабатывать потерю контекста
    });
    const scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);

    // Сохраняем в sceneRefs и в sceneManager
    sceneRefs.current.scene = scene;
    sceneRefs.current.engine = engine;
    sceneManager.scene = scene; // Для loadModel в sceneManager
    
    // Обработка потери WebGL контекста
    canvas.addEventListener('webglcontextlost', (e) => {
      console.warn('[useHomeScene] WebGL context lost!');
      e.preventDefault();
    });
    
    canvas.addEventListener('webglcontextrestored', () => {
      console.log('[useHomeScene] WebGL context restored, restarting render loop');
      if (sceneRefs.current.engine && sceneRefs.current.scene) {
        sceneRefs.current.engine.runRenderLoop(() => {
          sceneRefs.current.scene?.render();
        });
      }
    });
    
    // Сцена инициализирована - можно загружать одежду
    sceneInitializedRef.current = true;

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

          // Проверяем что URL не пустой
          if (!sceneUrl || sceneUrl === '' || sceneUrl === 'undefined') {
            console.error('[Scene.glb] ERROR: sceneUrl is empty or invalid!', sceneUrl);
            return;
          }

          // Загрузка модели аватара через sceneManager с Cache API
          // loadModel создаст новые клоны для текущей сцены (даже если модель в кэше)
          const result = await sceneManager.loadModel(sceneUrl);

          // Сохраняем в локальные переменные для использования в handleEquipItem
          const loadedMeshes = result.meshes;
          const loadedSkeleton = result.skeletons && result.skeletons.length > 0 ? result.skeletons[0] : null;

          setAvatarState({
            meshes: loadedMeshes,
            skeleton: loadedSkeleton,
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
          
          console.log(`[Scene.glb] ✅ Loaded ${result.meshes.length} meshes`);
          
          // Пробуем восстановить сцену из кэша IndexedDB (камера, поза, одежда)
          const restored = await loadCachedScene(scene);
          if (restored) {
            console.log('[useHomeScene] ✅ Full scene restored from IndexedDB cache');
          } else {
            console.log('[useHomeScene] ⚠️ IndexedDB cache miss - using default camera/pose');
          }
          
          // ✅ ВСЕГДА пытаемся восстановить освещение из localStorage (независимо от IndexedDB)
          const cachedLightSettings = localStorage.getItem('lightSettings');
          if (cachedLightSettings) {
            try {
              const parsed = JSON.parse(cachedLightSettings);
              console.log('[useHomeScene] 📝 Restoring light settings from localStorage:', parsed);
              setLightSettings(parsed);
              
              // Форсированно применяем освещение к сцене (на случай если setLightSettings не триггерит useEffect)
              if (hemisphericLight && pointLight) {
                hemisphericLight.intensity = parsed.hemisphericIntensity || 0.7;
                pointLight.intensity = parsed.pointIntensity || 0.5;
                pointLight.position.y = parsed.pointPositionY || 5;
                if (parsed.ambientColor) {
                  hemisphericLight.diffuse = BABYLON.Color3.FromHexString(parsed.ambientColor);
                  hemisphericLight.groundColor = BABYLON.Color3.FromHexString(parsed.ambientColor).scale(0.5);
                  hemisphericLight.specular = BABYLON.Color3.FromHexString(parsed.ambientColor).scale(0.7);
                }
                console.log('[useHomeScene] ✅ Lighting forcefully applied from localStorage');
              }
            } catch (error) {
              console.error('[useHomeScene] Failed to parse cached lightSettings:', error);
            }
          } else {
            console.log('[useHomeScene] ℹ️ No cached lighting found, using defaults');
          }
          
          // Scene.glb загружен, но ещё нужно загрузить одежду
          avatarLoadedRef.current = true;
          console.log('[useHomeScene] ✅ Scene.glb загружен, загружаем одежду...');
          
          // Функция для загрузки одежды с использованием локальных meshes/skeleton
          const equipItemDirect = async (slot: string, model3dPath: string) => {
            const modelUrl = !/^https?:\/\//.test(model3dPath) 
              ? window.location.origin + model3dPath 
              : model3dPath;
            
            try {
              console.log(`[equipItemDirect] 📥 Загружаем одежду для slot: ${slot}`);
              const itemResult = await sceneManager.loadModel(modelUrl);
              
              itemResult.meshes.forEach((mesh: any) => {
                // Используем локальные переменные вместо avatarState
                if (loadedMeshes[0]) mesh.parent = loadedMeshes[0];
                if (loadedSkeleton) mesh.skeleton = loadedSkeleton;

                if (mesh.material && mesh.material instanceof BABYLON.StandardMaterial) {
                  const material = mesh.material as BABYLON.StandardMaterial;
                  material.diffuseColor = material.diffuseColor || new BABYLON.Color3(1, 1, 1);
                  material.specularColor = material.specularColor || new BABYLON.Color3(0.2, 0.2, 0.2);
                  material.emissiveColor = material.emissiveColor || new BABYLON.Color3(0, 0, 0);
                  mesh.receiveShadows = true;
                }
              });

              console.log(`[equipItemDirect] ✅ Equipped ${itemResult.meshes.length} meshes to slot: ${slot}`);
              // Обновляем и ref и state
              equippedMeshesRef.current[slot] = itemResult.meshes;
              setEquippedMeshes((prev) => ({ ...prev, [slot]: itemResult.meshes }));
            } catch (error) {
              console.error(`[equipItemDirect] ❌ Error loading ${slot}:`, error);
            }
          };
          
          // Загружаем одежду если пользователь уже авторизован
          if (user?.id) {
            try {
              const equipResult: any = await userItemService.getUserEquippedItems(user.id);
              const itemsBySlot = equipResult?.equippedItems || {};
              const equipPromises: Promise<void>[] = [];
              
              Object.entries(itemsBySlot).forEach(([slot, items]) => {
                if (Array.isArray(items)) {
                  items.forEach((item: any) => {
                    const modelPath = item.model3d;
                    if (modelPath) {
                      equipPromises.push(equipItemDirect(slot, modelPath));
                    }
                  });
                }
              });
              
              await Promise.all(equipPromises);
              loadedEquipmentForUserRef.current = user.id;
              console.log('[useHomeScene] ✅ Одежда загружена!');
            } catch (err) {
              console.error('[useHomeScene] ❌ Ошибка загрузки одежды:', err);
            }
            
            // ✅ Сцена полностью готова! (Scene.glb + одежда)
            setSceneReady(true);
            console.log('[useHomeScene] ✅ Сцена полностью готова (с одеждой)!');
          } else {
            // Пользователь ещё не авторизован - НЕ устанавливаем sceneReady
            // Одежда будет загружена в отдельном useEffect когда user появится
            console.log('[useHomeScene] ⏳ Scene.glb загружен, ждём авторизации для загрузки одежды...');
          }
        } catch (error) {
          console.error('[Scene.glb] ❌ Ошибка загрузки модели:', error);
          avatarLoadedRef.current = false;
          setSceneReady(false); // В случае ошибки тоже сообщаем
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
      
      // Сохраняем состояние сцены (включая полные настройки освещения) перед выходом
      if (sceneRefs.current.scene) {
        saveSceneState(sceneRefs.current.scene).catch((error) => {
          console.error('[useHomeScene] Failed to save scene state on unmount:', error);
        });
      }
      
      // ВАЖНО: Теперь HomePage НЕ размонтируется, только скрывается через display:none
      // Поэтому НЕ останавливаем render loop и НЕ отключаем камеру
      // Engine продолжает работать, но canvas скрыт - это нормально для Babylon.js
      // При показе canvas снова - всё автоматически отрисуется
    };
  }, [initialLoadComplete]); // ← УДАЛИЛИ user?.id из зависимостей!

  // Отдельный эффект для загрузки экипированных предметов при изменении userId
  // Этот useEffect срабатывает если авторизация происходит ПОСЛЕ загрузки Scene.glb
  useEffect(() => {
    // Пропускаем если одежда уже загружена для этого пользователя
    if (!user?.id || !avatarLoadedRef.current || loadedEquipmentForUserRef.current === user.id) {
      return;
    }
    
    console.log('[useHomeScene] 🔄 Авторизация пришла после Scene.glb, загружаем одежду...');
    
    // Загружаем одежду и устанавливаем sceneReady
    (async () => {
      try {
        const equipResult: any = await userItemService.getUserEquippedItems(user.id);
        const itemsBySlot = equipResult?.equippedItems || {};
        
        for (const [slot, items] of Object.entries(itemsBySlot)) {
          if (Array.isArray(items)) {
            for (const item of items) {
              const modelPath = (item as any).model3d;
              if (modelPath) {
                await handleEquipItem(slot, modelPath);
              }
            }
          }
        }
        
        loadedEquipmentForUserRef.current = user.id;
        console.log('[useHomeScene] ✅ Одежда загружена (fallback)!');
        
        // Теперь устанавливаем sceneReady
        setSceneReady(true);
        console.log('[useHomeScene] ✅ Сцена полностью готова (fallback)!');
      } catch (err) {
        console.error('[useHomeScene] ❌ Ошибка загрузки одежды (fallback):', err);
        // Даже при ошибке устанавливаем sceneReady чтобы не зависнуть
        setSceneReady(true);
      }
    })();
  }, [user?.id, handleEquipItem, setSceneReady]); // ← Зависимости

  // Сохранение состояния сцены при закрытии приложения или уходе в фон
  useEffect(() => {
    const handleBeforeUnload = () => {
      // Сохраняем синхронно при закрытии вкладки
      if (sceneRefs.current.scene && avatarLoadedRef.current) {
        console.log('[useHomeScene] Saving scene state on beforeunload');
        saveSceneState(sceneRefs.current.scene);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Сохраняем при уходе приложения в фон
        if (sceneRefs.current.scene && avatarLoadedRef.current) {
          console.log('[useHomeScene] Saving scene state on visibility hidden');
          saveSceneState(sceneRefs.current.scene).catch((error) => {
            console.error('[useHomeScene] Failed to save scene state on visibility change:', error);
          });
        }
      } else {
        // Восстанавливаем рендеринг при возврате на вкладку
        if (sceneRefs.current.engine && sceneRefs.current.scene) {
          console.log('[useHomeScene] Restoring scene on visibility visible');
          const engine = sceneRefs.current.engine;
          const scene = sceneRefs.current.scene;
          const camera = sceneRefs.current.camera;
          
          // Перезапускаем render loop
          engine.stopRenderLoop();
          engine.runRenderLoop(() => {
            scene.render();
          });
          
          // Принудительно обновляем размер canvas
          engine.resize();
          
          // Переподключаем камеру к canvas
          if (camera && canvasRef.current) {
            camera.attachControl(canvasRef.current, true);
          }
          
          // Восстанавливаем видимость всех мешей в сцене
          scene.meshes.forEach((mesh) => {
            if (mesh.isVisible !== undefined) {
              mesh.isVisible = true;
            }
            if (mesh.setEnabled) {
              mesh.setEnabled(true);
            }
          });
          
          // Принудительно рендерим один кадр
          scene.render();
          
          console.log('[useHomeScene] Scene restored, meshes count:', scene.meshes.length);
        }
      }
    };

    // Слушаем события закрытия и фона
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [canvasRef]); // canvasRef нужен для переподключения камеры

  // Обновление света при изменении настроек
  useEffect(() => {
    const { hemisphericLight, pointLight, scene } = sceneRefs.current;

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

      // Автосохранение сцены при изменении освещения
      if (scene && avatarLoadedRef.current) {
        saveSceneState(scene).catch((error) => {
          console.error('[useHomeScene] Failed to autosave scene state:', error);
        });
      }
    }
  }, [lightSettings]);

  // Эффект для обработки переключения между вкладками внутри приложения
  // Когда возвращаемся на главную страницу - нужно обновить размер canvas
  useEffect(() => {
    if (isHomePage && sceneRefs.current.engine && sceneRefs.current.scene) {
      console.log('[useHomeScene] 🏠 Returned to home page, resizing canvas');
      
      // Небольшая задержка чтобы DOM успел обновиться (display: block)
      requestAnimationFrame(() => {
        const engine = sceneRefs.current.engine;
        const scene = sceneRefs.current.scene;
        
        if (engine && scene) {
          // Принудительно обновляем размер canvas
          engine.resize();
          
          // Принудительно рендерим кадр
          scene.render();
          
          console.log('[useHomeScene] ✅ Canvas resized, meshes count:', scene.meshes.length);
        }
      });
    }
  }, [isHomePage]);

  return {
    sceneRefs: sceneRefs.current,
    avatarState,
    equippedMeshes,
    lightSettings,
    updateLightSettings,
    handleEquipItem,
  };
};
