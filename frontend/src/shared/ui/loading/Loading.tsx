import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth';
import { useModels } from '@/features/3d-models';
import { preloadService, userItemService } from '@/services/api';
// @ts-ignore - sceneManager is a .js file
import { sceneManager } from '@/services/sceneManager';
import { DesktopRedirect } from '@/shared/ui/desktop-redirect';
import { LoadingProps } from './types';

const LOADING_MESSAGES = {
  INIT: 'Инициализация приложения...',
  AUTH: 'Проверка авторизации...',
  MODELS: 'Загрузка 3D моделей...',
  TEXTURES: 'Загрузка текстур...',
  ITEMS: 'Загрузка предметов гардероба...',
  COMPLETE: 'Загрузка завершена!',
};

export const Loading: React.FC<LoadingProps> = ({ initialProgress = 0, onLoadingComplete }) => {
  const [progress, setProgress] = useState(initialProgress);
  const [message, setMessage] = useState(LOADING_MESSAGES.INIT);
  const [isDesktop, setIsDesktop] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { isAuthenticated, loading: authLoading, user } = useAuth();
  const loadingComplete = useRef(false);
  const equipmentPreloaded = useRef(false);

  // Получаем доступ к контексту моделей
  const { addLoadedModel, setAvatarModelData, completeInitialLoad, sceneReady } = useModels();


  // Инициализируем контекст и preloadService
  useEffect(() => {
    // Установка колбэков для preloadService
    preloadService.setContextCallbacks(addLoadedModel, setAvatarModelData);
  }, [addLoadedModel, setAvatarModelData]);

  // Функция для предзагрузки одежды пользователя
  const preloadEquipment = async (userId: number) => {
    try {
      console.log('[Loading] 👕 Предзагрузка одежды для userId:', userId);
      const result: any = await userItemService.getUserEquippedItems(userId);
      const itemsBySlot = result?.equippedItems || {};
      
      // Собираем все URL моделей одежды
      const modelUrls: string[] = [];
      Object.values(itemsBySlot).forEach((items: any) => {
        if (Array.isArray(items)) {
          items.forEach((item: any) => {
            if (item.model3d) {
              const modelUrl = item.model3d.startsWith('http') 
                ? item.model3d 
                : window.location.origin + item.model3d;
              modelUrls.push(modelUrl);
            }
          });
        }
      });

      console.log('[Loading] 👕 Найдено моделей одежды:', modelUrls.length);

      // Предзагружаем все модели одежды параллельно в Cache API
      const cache = await caches.open('fckfsh-glb-models');
      await Promise.all(modelUrls.map(async (url) => {
        const cacheKey = sceneManager.getNormalizedCacheKey(url);
        const cached = await cache.match(cacheKey);
        if (!cached) {
          try {
            const response = await fetch(url);
            if (response.ok) {
              const blob = await response.blob();
              await cache.put(cacheKey, new Response(blob));
              console.log('[Loading] ✅ Закэширована одежда:', cacheKey);
            }
          } catch (err) {
            console.warn('[Loading] ⚠️ Не удалось закэшировать:', url);
          }
        } else {
          console.log('[Loading] 📦 Одежда уже в кэше:', cacheKey);
        }
      }));

      console.log('[Loading] 👕 Предзагрузка одежды завершена');
    } catch (error) {
      console.warn('[Loading] ⚠️ Ошибка предзагрузки одежды:', error);
    }
  };

  // Функция для инициализации загрузки ресурсов
  const initializeLoading = async (userId?: number) => {
    try {
      setMessage(LOADING_MESSAGES.MODELS);

      // Get Scene.glb URL from S3
      // @ts-ignore - getSceneUrl is a new method
      const sceneUrl = await preloadService.getSceneUrl();
      
      setMessage(LOADING_MESSAGES.MODELS);
      setProgress(20);

      try {
        // Загружаем blob напрямую через fetch и сохраняем в Cache API
        const cacheKey = sceneManager.getNormalizedCacheKey(sceneUrl);
        
        setProgress(30);
        
        // Проверяем Cache API
        const cachedBlob = await sceneManager.loadFromCacheAPI(cacheKey);
        
        if (cachedBlob) {
          console.log('[Loading] 📦 Scene.glb уже в кэше');
          setProgress(40);
        } else {
          setProgress(30);
          
          // Загружаем с сервера
          const response = await fetch(sceneUrl);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          
          setProgress(35);
          const blob = await response.blob();
          
          // Сохраняем в Cache API
          try {
            const cache = await caches.open('fckfsh-glb-models');
            await cache.put(cacheKey, new Response(blob));
          } catch (cacheError) {
            console.warn('[Loading] Failed to cache Scene.glb:', cacheError);
          }
          
          setProgress(40);
        }

        // Предзагружаем одежду ПАРАЛЛЕЛЬНО если есть userId
        if (userId) {
          setMessage(LOADING_MESSAGES.ITEMS);
          await preloadEquipment(userId);
        }
        
        setProgress(50);
        
        // Scene.glb и одежда закэшированы - сигнализируем что можно инициализировать 3D сцену
        completeInitialLoad();
        
        setMessage('Ожидание авторизации...');
      } catch (error: any) {
        console.warn('[Loading] Error preloading, continuing:', error);
        completeInitialLoad();
        setMessage('Ожидание авторизации...');
        setProgress(50);
      }
    } catch (error) {
      console.error('Ошибка инициализации загрузки:', error);
      completeInitialLoad();
      setMessage('Ожидание авторизации...');
      setProgress(50);
    }
  };

  const handleLoadingComplete = () => {
    if (loadingComplete.current) {
      return;
    }

    // Проверяем desktop
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    const isDesktopDevice = !/android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());

    if (isDesktopDevice) {
      setIsDesktop(true);
    }

    loadingComplete.current = true;
    completeInitialLoad();
    
    if (onLoadingComplete) {
      onLoadingComplete();
    }
  };

  useEffect(() => {
    // Инициализация
    setMessage(LOADING_MESSAGES.AUTH);
    setProgress(10);

    // Запускаем загрузку моделей (Scene.glb) сразу, без ожидания авторизации
    if (!authLoading) {
      // Передаём userId если пользователь уже авторизован
      initializeLoading(user?.id);
    }

    // Интеграция с Telegram
    if ((window as any).Telegram?.WebApp) {
      (window as any).Telegram.WebApp.ready();
      (window as any).Telegram.WebApp.expand();

      // Отключаем кнопку "Назад" на время загрузки
      if ((window as any).Telegram.WebApp.BackButton) {
        (window as any).Telegram.WebApp.BackButton.hide();
      }
    }
  }, [authLoading, user?.id]);
  
  // Дозагружаем одежду когда user появляется (если ещё не загружена)
  useEffect(() => {
    if (user?.id && !equipmentPreloaded.current && progress >= 40 && progress < 100) {
      equipmentPreloaded.current = true;
      setMessage(LOADING_MESSAGES.ITEMS);
      preloadEquipment(user.id).then(() => {
        console.log('[Loading] ✅ Одежда дозагружена после авторизации');
      });
    }
  }, [user?.id, progress]);

  // Подключаем к Telegram WebApp изменения прогресса
  useEffect(() => {
    if ((window as any).Telegram?.WebApp?.MainButton) {
      // Всегда скрываем кнопку во время загрузки
      (window as any).Telegram.WebApp.MainButton.hide();
    }
  }, []);

  // Следим за авторизацией
  useEffect(() => {
    console.log('[Loading] 🔍 Auth check:', { isAuthenticated, progress, sceneReady });
    if (isAuthenticated && progress < 60) {
      setMessage('Авторизация успешна!');
      setProgress(55);
    }
  }, [isAuthenticated, progress, sceneReady]);

  // Следим за готовностью 3D сцены И авторизацией
  useEffect(() => {
    console.log('[Loading] 🔍 Scene check:', { isAuthenticated, sceneReady, progress });
    // Ждём пока:
    // 1. Пользователь авторизован
    // 2. 3D сцена готова (Scene.glb загружен в Babylon.js)
    // 3. Прогресс достиг 50% (кэширование завершено)
    if (isAuthenticated && sceneReady && progress >= 50 && progress < 100) {
      console.log('[Loading] ✅ Авторизация + 3D сцена готовы! Завершаем загрузку...');
      setMessage('Загрузка интерфейса...');
      setProgress(75);

      // Плавно доводим до 100%
      setTimeout(() => {
        setProgress(90);
        setTimeout(() => {
          setMessage(LOADING_MESSAGES.COMPLETE);
          setProgress(100);

          // Небольшая задержка перед скрытием, чтобы пользователь увидел 100%
          setTimeout(() => {
            if (!loadingComplete.current) {
              handleLoadingComplete();
            }
          }, 300);
        }, 200);
      }, 200);
    }
  }, [isAuthenticated, sceneReady, progress]);

  // Fallback: если sceneReady не приходит через 5 секунд после авторизации - продолжаем
  useEffect(() => {
    if (isAuthenticated && !sceneReady && progress >= 50 && progress < 100) {
      const fallbackTimeout = setTimeout(() => {
        if (!loadingComplete.current && !sceneReady) {
          console.warn('[Loading] ⚠️ sceneReady не пришёл за 5с, продолжаем без него');
          setMessage('Загрузка интерфейса...');
          setProgress(75);

          setTimeout(() => {
            setProgress(90);
            setTimeout(() => {
              setMessage(LOADING_MESSAGES.COMPLETE);
              setProgress(100);
              setTimeout(() => {
                if (!loadingComplete.current) {
                  handleLoadingComplete();
                }
              }, 300);
            }, 200);
          }, 200);
        }
      }, 5000);

      return () => clearTimeout(fallbackTimeout);
    }
  }, [isAuthenticated, sceneReady, progress]);

  // Fallback: если нет авторизации через 3 секунды - продолжаем
  useEffect(() => {
    if (progress >= 50 && !isAuthenticated && !authLoading) {
      const fallbackTimeout = setTimeout(() => {
        if (!loadingComplete.current) {
          console.warn('[Loading] No auth after 3s, continuing without auth');
          setMessage('Загрузка интерфейса...');
          setProgress(75);

          setTimeout(() => {
            setProgress(90);
            setTimeout(() => {
              setMessage(LOADING_MESSAGES.COMPLETE);
              setProgress(100);
              setTimeout(() => {
                if (!loadingComplete.current) {
                  handleLoadingComplete();
                }
              }, 300);
            }, 200);
          }, 200);
        }
      }, 3000);

      return () => clearTimeout(fallbackTimeout);
    }
  }, [progress, isAuthenticated, authLoading]);

  // Таймаут: если загрузка не завершится за 15 секунд - показываем ошибку
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (!loadingComplete.current && !hasError) {
        console.warn('[Loading] ⚠️ Timeout после 15 секунд - показываем ошибку');
        setHasError(true);
        setErrorMessage('Загрузка занимает слишком много времени');
      }
    }, 15000);

    return () => clearTimeout(timeoutId);
  }, [hasError]);

  // Обработчик повторной попытки
  const handleRetry = () => {
    window.location.reload();
  };

  if (isDesktop) {
    return <DesktopRedirect />;
  }

  // Экран ошибки
  if (hasError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-full bg-[#121212] text-white fixed top-0 left-0 z-[9999] px-4">
        <div className="mb-6">
          <img src="/icons/LoadingLogo.svg" alt="FCK FSH" className="w-[250px]" />
        </div>
        
        <div className="max-w-md text-center mb-8">
          <div className="text-semantic-error text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-gill-bold mb-3">{errorMessage}</h2>
          <p className="text-text-muted font-gill-light mb-2">
            Проверьте подключение к интернету и попробуйте снова
          </p>
          <p className="text-sm text-text-hint font-gill-light">
            Если проблема повторяется, перезапустите приложение
          </p>
        </div>

        <button
          onClick={handleRetry}
          className="bg-bg-surface text-text-primary px-8 py-3 rounded-xl font-gill-bold text-lg hover:bg-bg-hover active:scale-95 transition-all"
        >
         Попробовать снова
        </button>

        <div className="mt-8 text-xs text-text-subtle">
          <p>Прогресс загрузки: {progress}%</p>
          <p className="mt-1">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-[#121212] text-white fixed top-0 left-0 z-[9999]">
      <div className="mb-6">
        <img src="/icons/LoadingLogo.svg" alt="FCK FSH" className="w-[250px] animate-pulse" />
      </div>
      <p className="text-xl mb-2 font-gill-light">{message}</p>
      <div className="w-[250px] h-[10px] bg-white/20 rounded-md overflow-hidden">
        <div
          className="h-full bg-white transition-all duration-300 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
