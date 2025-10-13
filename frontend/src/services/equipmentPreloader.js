import { userItemService } from './api';
import { sceneManager } from './sceneManager';

/**
 * Сервис для предзагрузки и кэширования данных экипировки
 */
class EquipmentPreloader {
  constructor() {
    // Кэш данных экипировки
    this.equippedItemsCache = new Map(); // userId -> equipmentData
    this.lastUpdateTime = new Map(); // userId -> timestamp
    
    // Кэш моделей экипировки
    this.equipmentModelsCache = new Map(); // modelPath -> modelData
    
    // Настройки кэша
    this.CACHE_TTL = 5 * 60 * 1000; // 5 минут
    this.MAX_CACHE_SIZE = 50; // максимальное количество пользователей в кэше
    
    // Очередь предзагрузки
    this.preloadQueue = [];
    this.isPreloading = false;
    
    console.log('EquipmentPreloader инициализирован');
  }

  /**
   * Получение экипированных предметов пользователя с кэшированием
   */
  async getEquippedItems(userId, forceRefresh = false) {
    const cacheKey = String(userId);
    const now = Date.now();
    
    // Проверяем кэш
    if (!forceRefresh && this.equippedItemsCache.has(cacheKey)) {
      const lastUpdate = this.lastUpdateTime.get(cacheKey) || 0;
      if (now - lastUpdate < this.CACHE_TTL) {
        console.log(`Используем кэшированную экипировку для пользователя ${userId}`);
        return this.equippedItemsCache.get(cacheKey);
      }
    }

    try {
      console.log(`Загружаем экипировку пользователя ${userId} с сервера`);
      const response = await userItemService.getUserEquippedItems(userId);
      
      // Обновляем кэш
      this.equippedItemsCache.set(cacheKey, response);
      this.lastUpdateTime.set(cacheKey, now);
      
      // Ограничиваем размер кэша
      this.limitCacheSize();
      
      // Добавляем модели в очередь предзагрузки
      this.queueModelsForPreload(response.equippedItems);
      
      return response;
      
    } catch (error) {
      console.error(`Ошибка получения экипировки пользователя ${userId}:`, error);
      
      // Возвращаем кэшированные данные если есть
      if (this.equippedItemsCache.has(cacheKey)) {
        console.warn('Используем устаревшие данные из кэша');
        return this.equippedItemsCache.get(cacheKey);
      }
      
      throw error;
    }
  }

  /**
   * Предзагрузка экипировки для текущего пользователя
   */
  async preloadCurrentUserEquipment(userId) {
    try {
      console.log(`Предзагрузка экипировки для пользователя ${userId}`);
      
      // Получаем данные экипировки
      const equipmentData = await this.getEquippedItems(userId);
      
      // Предзагружаем модели в фоновом режиме
      this.startBackgroundPreloading();
      
      return equipmentData;
      
    } catch (error) {
      console.error('Ошибка предзагрузки экипировки:', error);
      return { equippedItems: {} };
    }
  }

  /**
   * Добавление моделей в очередь предзагрузки
   */
  queueModelsForPreload(equippedItems) {
    Object.values(equippedItems).flat().forEach(item => {
      if (item.model3d && !this.equipmentModelsCache.has(item.model3d)) {
        // Проверяем, нет ли уже в очереди
        const alreadyQueued = this.preloadQueue.some(queued => queued.path === item.model3d);
        if (!alreadyQueued) {
          this.preloadQueue.push({
            path: item.model3d,
            priority: item.slot === 'full' ? 1 : 2, // полные предметы имеют приоритет
            name: item.name,
            slot: item.slot
          });
        }
      }
    });

    // Сортируем по приоритету
    this.preloadQueue.sort((a, b) => a.priority - b.priority);
  }

  /**
   * Запуск фоновой предзагрузки моделей
   */
  async startBackgroundPreloading() {
    if (this.isPreloading || this.preloadQueue.length === 0) {
      return;
    }

    this.isPreloading = true;
    console.log(`Начинаем предзагрузку ${this.preloadQueue.length} моделей экипировки`);

    // Предзагружаем модели по одной, чтобы не блокировать интерфейс
    while (this.preloadQueue.length > 0) {
      const modelInfo = this.preloadQueue.shift();
      
      try {
        // Небольшая задержка между загрузками
        await new Promise(resolve => setTimeout(resolve, 100));
        
        await this.preloadEquipmentModel(modelInfo.path, modelInfo);
        console.log(`Предзагружена модель: ${modelInfo.name}`);
        
      } catch (error) {
        console.warn(`Ошибка предзагрузки модели ${modelInfo.path}:`, error);
        // Продолжаем загрузку других моделей
      }
    }

    this.isPreloading = false;
    console.log('Фоновая предзагрузка моделей завершена');
  }

  /**
   * Предзагрузка конкретной модели экипировки
   */
  async preloadEquipmentModel(modelPath, modelInfo = {}) {
    if (this.equipmentModelsCache.has(modelPath)) {
      return this.equipmentModelsCache.get(modelPath);
    }

    try {
      // Используем SceneManager для загрузки модели
      const modelData = await sceneManager.loadModel(modelPath);
      
      // Сохраняем в кэш с дополнительной информацией
      const cacheData = {
        ...modelData,
        info: modelInfo,
        loadedAt: Date.now()
      };
      
      this.equipmentModelsCache.set(modelPath, cacheData);
      
      return cacheData;
      
    } catch (error) {
      console.error(`Ошибка предзагрузки модели ${modelPath}:`, error);
      throw error;
    }
  }

  /**
   * Экипировка предмета с использованием кэша
   */
  async equipItem(slot, modelPath, userId = null) {
    try {
      // Сначала пытаемся предзагрузить модель если её нет
      if (modelPath && !this.equipmentModelsCache.has(modelPath)) {
        await this.preloadEquipmentModel(modelPath, { slot });
      }

      // Используем SceneManager для экипировки
      await sceneManager.equipItem(slot, modelPath);
      
      // Обновляем кэш экипировки если передан userId
      if (userId) {
        this.updateEquipmentCache(userId, slot, modelPath);
      }
      
      console.log(`Предмет экипирован в слот ${slot}`);
      
    } catch (error) {
      console.error(`Ошибка экипировки предмета в слот ${slot}:`, error);
      throw error;
    }
  }

  /**
   * Обновление кэша экипировки при изменении предмета
   */
  updateEquipmentCache(userId, slot, modelPath) {
    const cacheKey = String(userId);
    if (!this.equippedItemsCache.has(cacheKey)) {
      return;
    }

    const equipmentData = this.equippedItemsCache.get(cacheKey);
    if (!equipmentData.equippedItems) {
      equipmentData.equippedItems = {};
    }

    if (modelPath) {
      // Добавляем/обновляем предмет в слоте
      equipmentData.equippedItems[slot] = [{
        model3d: modelPath,
        slot: slot
      }];
    } else {
      // Удаляем предмет из слота
      delete equipmentData.equippedItems[slot];
    }

    // Обновляем время последнего обновления
    this.lastUpdateTime.set(cacheKey, Date.now());
    
    console.log(`Обновлен кэш экипировки для пользователя ${userId}, слот ${slot}`);
  }

  /**
   * Массовая экипировка с предзагрузкой
   */
  async equipMultipleItems(itemsData, userId = null) {
    try {
      // Предзагружаем все необходимые модели параллельно
      const preloadPromises = Object.entries(itemsData).map(([slot, items]) => {
        const item = Array.isArray(items) ? items[0] : items;
        if (item?.model3d && !this.equipmentModelsCache.has(item.model3d)) {
          return this.preloadEquipmentModel(item.model3d, { slot, name: item.name });
        }
        return Promise.resolve();
      }).filter(Boolean);

      if (preloadPromises.length > 0) {
        console.log(`Предзагружаем ${preloadPromises.length} моделей для массовой экипировки`);
        await Promise.allSettled(preloadPromises);
      }

      // Используем SceneManager для массовой экипировки
      await sceneManager.equipMultipleItems(itemsData);
      
      console.log('Массовая экипировка с предзагрузкой завершена');
      
    } catch (error) {
      console.error('Ошибка массовой экипировки:', error);
      throw error;
    }
  }

  /**
   * Ограничение размера кэша
   */
  limitCacheSize() {
    if (this.equippedItemsCache.size <= this.MAX_CACHE_SIZE) {
      return;
    }

    // Удаляем самые старые записи
    const entries = Array.from(this.lastUpdateTime.entries())
      .sort((a, b) => a[1] - b[1]) // сортируем по времени обновления
      .slice(0, this.equippedItemsCache.size - this.MAX_CACHE_SIZE);

    entries.forEach(([userId]) => {
      this.equippedItemsCache.delete(userId);
      this.lastUpdateTime.delete(userId);
    });

    console.log(`Очистка кэша: удалено ${entries.length} записей`);
  }

  /**
   * Очистка кэша моделей
   */
  clearModelsCache() {
    this.equipmentModelsCache.clear();
    console.log('Кэш моделей экипировки очищен');
  }

  /**
   * Инвалидация кэша экипировки пользователя
   */
  invalidateUserEquipment(userId) {
    const cacheKey = String(userId);
    this.equippedItemsCache.delete(cacheKey);
    this.lastUpdateTime.delete(cacheKey);
    console.log(`Кэш экипировки пользователя ${userId} инвалидирован`);
  }

  /**
   * Получение статистики кэша
   */
  getCacheStats() {
    return {
      equipmentCache: {
        size: this.equippedItemsCache.size,
        maxSize: this.MAX_CACHE_SIZE
      },
      modelsCache: {
        size: this.equipmentModelsCache.size,
        models: Array.from(this.equipmentModelsCache.keys())
      },
      preloadQueue: {
        size: this.preloadQueue.length,
        isPreloading: this.isPreloading
      }
    };
  }

  /**
   * Полная очистка всех кэшей
   */
  clearAllCaches() {
    this.equippedItemsCache.clear();
    this.lastUpdateTime.clear();
    this.equipmentModelsCache.clear();
    this.preloadQueue.length = 0;
    this.isPreloading = false;
    console.log('Все кэши EquipmentPreloader очищены');
  }
}

// Создаем единственный экземпляр
export const equipmentPreloader = new EquipmentPreloader();
export default equipmentPreloader;