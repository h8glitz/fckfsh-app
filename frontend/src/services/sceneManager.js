import * as BABYLON from '@babylonjs/core';
import '@babylonjs/loaders/glTF';

/**
 * Менеджер 3D-сцены для оптимизированной работы с аватаром и экипировкой
 */
class SceneManager {
  constructor() {
    // Основные объекты сцены
    this.engine = null;
    this.scene = null;
    this.camera = null;
    this.canvas = null;
    
    // Модели и меши
    this.avatarMeshes = [];
    this.avatarSkeleton = null;
    this.equippedMeshes = new Map(); // slot -> meshes[]
    
    // Освещение
    this.hemisphericLight = null;
    this.pointLight = null;
    
    // Кэш моделей
    this.modelsCache = new Map(); // path -> { meshes, skeletons }
    
    // Состояние
    this.isInitialized = false;
    this.isAvatarLoaded = false;
    
    // Настройки камеры по умолчанию
    this.defaultCameraPosition = {
      alpha: 1.53,
      beta: 1.59,
      radius: 4.28,
      target: new BABYLON.Vector3(0, 1, 0)
    };
    
    // Настройки освещения по умолчанию
    this.defaultLightSettings = {
      hemisphericIntensity: 0.7,
      pointIntensity: 0.5,
      pointPositionY: 5,
      ambientColor: '#ffffff'
    };
    
    this.currentLightSettings = { ...this.defaultLightSettings };
  }

  /**
   * Инициализация сцены с canvas
   */
  async initialize(canvas) {
    if (this.isInitialized) {
      console.warn('SceneManager уже инициализирован');
      return;
    }
    
    try {
      this.canvas = canvas;
      
      // Создаем движок
      this.engine = new BABYLON.Engine(canvas, true, {
        preserveDrawingBuffer: true,
        stencil: true
      });
      
      // Создаем сцену
      this.scene = new BABYLON.Scene(this.engine);
      this.scene.clearColor = new BABYLON.Color4(0, 0, 0, 0);
      
      // Настройка камеры
      this.setupCamera();
      
      // Настройка освещения
      this.setupLighting();
      
      // Настройка рендеринга
      this.setupRenderLoop();
      
      // Обработчик изменения размера
      this.setupResizeHandler();
      
      this.isInitialized = true;
      console.log('SceneManager инициализирован успешно');
      
    } catch (error) {
      console.error('Ошибка инициализации SceneManager:', error);
      throw error;
    }
  }

  /**
   * Настройка камеры
   */
  setupCamera() {
    const pos = this.defaultCameraPosition;
    this.camera = new BABYLON.ArcRotateCamera(
      'Camera',
      pos.alpha,
      pos.beta,
      pos.radius,
      pos.target,
      this.scene
    );
    
    this.camera.attachControl(this.canvas, true);
    this.camera.minZ = 0.1;
    this.camera.wheelDeltaPercentage = 0.01;
    this.camera.upperRadiusLimit = pos.radius;
    this.camera.lowerRadiusLimit = pos.radius;
    this.camera.useBouncingBehavior = false;
    this.camera.panningSensibility = 0;
    this.camera.upperBetaLimit = 1.86;
    this.camera.lowerBetaLimit = 0.1;
  }

  /**
   * Настройка освещения
   */
  setupLighting() {
    // Полусферический свет
    this.hemisphericLight = new BABYLON.HemisphericLight(
      'hemisphericLight', 
      new BABYLON.Vector3(0, 1, 0), 
      this.scene
    );
    
    // Точечный свет
    this.pointLight = new BABYLON.PointLight(
      'pointLight',
      new BABYLON.Vector3(0, 5, 0),
      this.scene
    );
    
    // Применяем настройки освещения
    this.updateLightSettings(this.currentLightSettings);
  }

  /**
   * Настройка цикла рендеринга
   */
  setupRenderLoop() {
    this.engine.runRenderLoop(() => {
      if (this.scene) {
        this.scene.render();
      }
    });
  }

  /**
   * Настройка обработчика изменения размера
   */
  setupResizeHandler() {
    window.addEventListener('resize', () => {
      if (this.engine) {
        this.engine.resize();
      }
    });
  }

  /**
   * Загрузка модели аватара
   */
  async loadAvatar(modelPath = '/3D/Scene.glb') {
    if (this.isAvatarLoaded) {
      console.log('Аватар уже загружен');
      return { meshes: this.avatarMeshes, skeleton: this.avatarSkeleton };
    }

    try {
      const result = await this.loadModel(modelPath);
      
      this.avatarMeshes = result.meshes;
      this.avatarSkeleton = result.skeletons?.[0] || null;
      this.isAvatarLoaded = true;
      
      // Применяем камеру после загрузки аватара
      setTimeout(() => {
        this.resetCameraPosition();
      }, 200);
      
      console.log('Аватар загружен успешно:', this.avatarMeshes.length, 'мешей');
      return { meshes: this.avatarMeshes, skeleton: this.avatarSkeleton };
      
    } catch (error) {
      console.error('Ошибка загрузки аватара:', error);
      throw error;
    }
  }

  /**
   * Универсальная загрузка 3D-модели
   */
  async loadModel(modelPath) {
    // Проверяем кэш
    if (this.modelsCache.has(modelPath)) {
      console.log(`Используем модель из кэша: ${modelPath}`);
      const cached = this.modelsCache.get(modelPath);
      
      // Клонируем меши для нового использования
      const clonedMeshes = cached.meshes.map(mesh => mesh.clone(mesh.name + '_clone'));
      
      return { 
        meshes: clonedMeshes, 
        skeletons: cached.skeletons 
      };
    }

    return new Promise((resolve, reject) => {
      // Определяем полный URL к модели
      let modelUrl = modelPath;
      if (!/^https?:\/\//.test(modelUrl)) {
        modelUrl = window.location.origin + modelPath;
      }

      const lastSlashIndex = modelUrl.lastIndexOf('/');
      const rootUrl = lastSlashIndex !== -1 ? modelUrl.substring(0, lastSlashIndex + 1) : '';
      const filename = lastSlashIndex !== -1 ? modelUrl.substring(lastSlashIndex + 1) : modelUrl;

      BABYLON.SceneLoader.ImportMesh(
        '',
        rootUrl,
        filename,
        this.scene,
        (meshes, particleSystems, skeletons) => {
          // Сохраняем оригинал в кэш
          this.modelsCache.set(modelPath, {
            meshes: meshes.map(mesh => mesh.clone(mesh.name + '_original')),
            skeletons
          });
          
          console.log(`Модель загружена: ${modelPath}, мешей: ${meshes.length}`);
          resolve({ meshes, skeletons });
        },
        (progress) => {
          if (progress.lengthComputable) {
            const percentage = (progress.loaded * 100 / progress.total).toFixed(2);
            console.log(`Загрузка модели ${modelPath}: ${percentage}%`);
          }
        },
        (scene, message, exception) => {
          console.error(`Ошибка загрузки модели ${modelPath}:`, message, exception);
          reject(new Error(`Ошибка загрузки модели: ${message}`));
        }
      );
    });
  }

  /**
   * Экипировка предмета
   */
  async equipItem(slot, modelPath, force = false) {
    if (!this.isAvatarLoaded) {
      throw new Error('Аватар не загружен');
    }

    try {
      // Снимаем предыдущую экипировку в слоте
      this.unequipSlot(slot);

      if (!modelPath) {
        console.log(`Слот ${slot} очищен`);
        return;
      }

      // Загружаем новую модель
      const result = await this.loadModel(modelPath);
      
      // Привязываем к аватару
      const equippedMeshes = result.meshes.map(mesh => {
        if (this.avatarMeshes[0]) {
          mesh.parent = this.avatarMeshes[0];
        }
        if (this.avatarSkeleton) {
          mesh.skeleton = this.avatarSkeleton;
        }
        
        // Применяем освещение к новым мешам
        this.applyLightingToMesh(mesh);
        
        return mesh;
      });

      // Сохраняем экипированные меши
      this.equippedMeshes.set(slot, equippedMeshes);
      
      console.log(`Предмет экипирован в слот ${slot}:`, equippedMeshes.length, 'мешей');
      
    } catch (error) {
      console.error(`Ошибка экипировки предмета в слот ${slot}:`, error);
      throw error;
    }
  }

  /**
   * Снятие экипировки с слота
   */
  unequipSlot(slot) {
    if (this.equippedMeshes.has(slot)) {
      const meshes = this.equippedMeshes.get(slot);
      meshes.forEach(mesh => {
        try {
          mesh.dispose();
        } catch (error) {
          console.warn('Ошибка при удалении меша:', error);
        }
      });
      this.equippedMeshes.delete(slot);
      console.log(`Слот ${slot} очищен`);
    }
  }

  /**
   * Массовая экипировка предметов
   */
  async equipMultipleItems(itemsData) {
    if (!this.isAvatarLoaded) {
      throw new Error('Аватар не загружен');
    }

    const promises = Object.entries(itemsData).map(([slot, items]) => {
      // Берем первый предмет из каждого слота (или можно изменить логику)
      const item = Array.isArray(items) ? items[0] : items;
      if (item?.model3d) {
        return this.equipItem(slot, item.model3d).catch(error => {
          console.error(`Ошибка экипировки предмета в слот ${slot}:`, error);
        });
      }
    }).filter(Boolean);

    await Promise.allSettled(promises);
    console.log('Массовая экипировка завершена');
  }

  /**
   * Обновление настроек освещения
   */
  updateLightSettings(settings) {
    if (!this.hemisphericLight || !this.pointLight) return;

    // Обновляем текущие настройки
    this.currentLightSettings = { ...this.currentLightSettings, ...settings };

    const s = this.currentLightSettings;

    // Полусферический свет
    this.hemisphericLight.intensity = s.hemisphericIntensity || 0.7;
    if (s.ambientColor) {
      this.hemisphericLight.diffuse = BABYLON.Color3.FromHexString(s.ambientColor);
      this.hemisphericLight.groundColor = BABYLON.Color3.FromHexString(s.ambientColor).scale(0.5);
      this.hemisphericLight.specular = BABYLON.Color3.FromHexString(s.ambientColor).scale(0.7);
    }

    // Точечный свет
    this.pointLight.intensity = s.pointIntensity || 0.5;
    this.pointLight.position.y = s.pointPositionY || 5;

    // Применяем освещение ко всем мешам
    this.applyLightingToAllMeshes();

    // Сохраняем в localStorage
    try {
      localStorage.setItem('lightSettings', JSON.stringify(this.currentLightSettings));
    } catch (error) {
      console.warn('Ошибка сохранения настроек освещения:', error);
    }
  }

  /**
   * Применение освещения к конкретному мешу
   */
  applyLightingToMesh(mesh) {
    if (!mesh.material) return;

    mesh.material.diffuseColor = mesh.material.diffuseColor || new BABYLON.Color3(1, 1, 1);
    mesh.material.specularColor = mesh.material.specularColor || new BABYLON.Color3(1, 1, 1);
    mesh.material.emissiveColor = mesh.material.emissiveColor || new BABYLON.Color3(0, 0, 0);
    mesh.material.ambientColor = mesh.material.ambientColor || new BABYLON.Color3(0, 0, 0);

    if (mesh.material.needAlphaBlending && mesh.material.alpha < 1.0) {
      mesh.material.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
    }

    mesh.receiveShadows = true;
  }

  /**
   * Применение освещения ко всем мешам
   */
  applyLightingToAllMeshes() {
    if (!this.scene) return;

    this.scene.meshes.forEach(mesh => {
      this.applyLightingToMesh(mesh);
    });
  }

  /**
   * Сброс позиции камеры к дефолтной
   */
  resetCameraPosition() {
    if (!this.camera) return;

    const pos = this.defaultCameraPosition;
    this.camera.alpha = pos.alpha;
    this.camera.beta = pos.beta;
    this.camera.radius = pos.radius;
    this.camera.setTarget(new BABYLON.Vector3(pos.target.x, pos.target.y, pos.target.z));
  }

  /**
   * Загрузка настроек освещения из localStorage
   */
  loadLightSettings() {
    try {
      const saved = localStorage.getItem('lightSettings');
      if (saved) {
        const settings = JSON.parse(saved);
        this.updateLightSettings(settings);
      }
    } catch (error) {
      console.warn('Ошибка загрузки настроек освещения:', error);
    }
  }

  /**
   * Получение информации о загруженных предметах
   */
  getEquippedItemsInfo() {
    const info = {};
    this.equippedMeshes.forEach((meshes, slot) => {
      info[slot] = {
        meshCount: meshes.length,
        meshNames: meshes.map(m => m.name)
      };
    });
    return info;
  }

  /**
   * Очистка всей экипировки
   */
  clearAllEquipment() {
    this.equippedMeshes.forEach((meshes, slot) => {
      meshes.forEach(mesh => {
        try {
          mesh.dispose();
        } catch (error) {
          console.warn('Ошибка при удалении меша:', error);
        }
      });
    });
    this.equippedMeshes.clear();
    console.log('Вся экипировка очищена');
  }

  /**
   * Освобождение ресурсов
   */
  dispose() {
    try {
      // Очищаем экипировку
      this.clearAllEquipment();

      // Останавливаем рендер-луп
      if (this.engine) {
        this.engine.stopRenderLoop();
      }

      // Очищаем сцену
      if (this.scene) {
        this.scene.dispose();
      }

      // Освобождаем движок
      if (this.engine) {
        this.engine.dispose();
      }

      // Очищаем кэш
      this.modelsCache.clear();

      // Сбрасываем состояние
      this.isInitialized = false;
      this.isAvatarLoaded = false;

      console.log('SceneManager освобожден');
      
    } catch (error) {
      console.error('Ошибка при освобождении SceneManager:', error);
    }
  }
}

// Создаем единственный экземпляр (синглтон)
export const sceneManager = new SceneManager();
export default sceneManager;