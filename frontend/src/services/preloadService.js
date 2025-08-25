import * as BABYLON from '@babylonjs/core';

export const preloadService = {
  getAvailableModels: async () => {
    try {
      const response = await fetch('/api/models/available');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  preloadModels: async (modelPaths, onProgress) => {
    return new Promise((resolve, reject) => {
      const assetManager = new BABYLON.AssetsManager();
      const results = [];

      modelPaths.forEach((path, index) => {
        const meshTask = assetManager.addMeshTask(`model_${index}`, '', path, '');
        
        meshTask.onSuccess = (task) => {
          results.push({ path, success: true, meshes: task.loadedMeshes });
        };
        
        meshTask.onError = (task, message, exception) => {
          results.push({ path, success: false, error: message || exception });
        };
      });

      if (onProgress) {
        assetManager.onProgress = (remainingCount, totalCount) => {
          const progress = ((totalCount - remainingCount) / totalCount) * 100;
          onProgress(progress);
        };
      }

      assetManager.onFinish = () => {
        resolve(results);
      };

      assetManager.load();
    });
  },

  preloadImages: async (imagePaths, onProgress) => {
    const results = [];
    const totalImages = imagePaths.length;
    let loadedCount = 0;

    const loadPromises = imagePaths.map((path) => {
      return new Promise((resolve) => {
        const img = new Image();
        
        img.onload = () => {
          loadedCount++;
          if (onProgress) {
            onProgress((loadedCount / totalImages) * 100);
          }
          results.push({ path, success: true });
          resolve();
        };
        
        img.onerror = () => {
          loadedCount++;
          if (onProgress) {
            onProgress((loadedCount / totalImages) * 100);
          }
          results.push({ path, success: false, error: 'Failed to load image' });
          resolve();
        };
        
        img.src = path;
      });
    });

    await Promise.all(loadPromises);
    return results;
  },

  saveLoadingState: async (key, state) => {
    try {
      const request = indexedDB.open('PreloadCache', 1);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('loadingStates')) {
          db.createObjectStore('loadingStates', { keyPath: 'key' });
        }
      };
      
      return new Promise((resolve, reject) => {
        request.onsuccess = (event) => {
          const db = event.target.result;
          
          if (!db.objectStoreNames.contains('loadingStates')) {
            resolve(false);
            return;
          }
          
          const transaction = db.transaction(['loadingStates'], 'readwrite');
          const store = transaction.objectStore('loadingStates');
          
          store.put({ key, state, timestamp: Date.now() });
          
          transaction.oncomplete = () => resolve(true);
          transaction.onerror = () => reject(transaction.error);
        };
        
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      return false;
    }
  },

  getLoadingState: async (key) => {
    try {
      const request = indexedDB.open('PreloadCache', 1);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('loadingStates')) {
          db.createObjectStore('loadingStates', { keyPath: 'key' });
        }
      };
      
      return new Promise((resolve, reject) => {
        request.onsuccess = (event) => {
          const db = event.target.result;
          
          if (!db.objectStoreNames.contains('loadingStates')) {
            resolve(null);
            return;
          }
          
          const transaction = db.transaction(['loadingStates'], 'readonly');
          const store = transaction.objectStore('loadingStates');
          const getRequest = store.get(key);
          
          getRequest.onsuccess = () => {
            const result = getRequest.result;
            resolve(result ? result.state : null);
          };
          
          getRequest.onerror = () => reject(getRequest.error);
        };
        
        request.onerror = () => reject(request.error);
      });
    } catch (error) {
      return null;
    }
  },

  // Callback storage for context integration
  contextCallbacks: {
    addLoadedModel: null,
    setAvatarModelData: null
  },

  setContextCallbacks: function(addLoadedModel, setAvatarModelData) {
    this.contextCallbacks.addLoadedModel = addLoadedModel;
    this.contextCallbacks.setAvatarModelData = setAvatarModelData;
  }
};

export default preloadService;