import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth';
import { useModels } from '@/features/3d-models';
import { preloadService } from '@/services/api';
import { DesktopRedirect } from '@/shared/ui/desktop-redirect';
import { LoadingProps } from './types';

const LOADING_MESSAGES = {
  INIT: 'Инициализация приложения...',
  AUTH: 'Проверка авторизации...',
  MODELS: 'Загрузка 3D моделей...',
  TEXTURES: 'Загрузка текстур...',
  ITEMS: 'Загрузка предметов гардероба...',
  COMPLETE: 'Загрузка завершена!'
};

export const Loading: React.FC<LoadingProps> = ({ initialProgress = 0, onLoadingComplete }) => {
  const [progress, setProgress] = useState(initialProgress);
  const [message, setMessage] = useState(LOADING_MESSAGES.INIT);
  const [isDesktop, setIsDesktop] = useState(false);
  const loadedModels = useRef(new Map());
  const { user, loading: authLoading } = useAuth();
  const loadingComplete = useRef(false);
  
  // Получаем доступ к контексту моделей
  const { addLoadedModel, setAvatarModelData, completeInitialLoad } = useModels();

  // Функция для загрузки состояния из IndexedDB/localStorage через сервис
  const loadSavedState = async () => {
    try {
      const savedState = await preloadService.getLoadingState();
      if (savedState && savedState.progress) {
        setProgress(savedState.progress);
        if (savedState.loadedModels) {
          savedState.loadedModels.forEach((model: string) => {
            loadedModels.current.set(model, true);
          });
        }
        return savedState.progress;
      }
      return initialProgress;
    } catch (error) {
      console.error('Ошибка загрузки сохраненного состояния:', error);
      return initialProgress;
    }
  };

  // Функция для сохранения состояния через сервис
  const saveState = async (currentProgress: number, loadedAssets: Map<any, any> = new Map()) => {
    try {
      await preloadService.saveLoadingState({
        progress: currentProgress,
        loadedModels: Array.from(loadedAssets.keys()),
      });
    } catch (error) {
      console.error('Ошибка сохранения состояния:', error);
    }
  };

  // Инициализируем контекст и preloadService
  useEffect(() => {
    // Установка колбэков для preloadService
    preloadService.setContextCallbacks(addLoadedModel, setAvatarModelData);
  }, [addLoadedModel, setAvatarModelData]);

  // Функция для инициализации загрузки ресурсов
  const initializeLoading = async () => {
    try {
      setMessage(LOADING_MESSAGES.MODELS);
      
      // Упрощаем список моделей для предварительной загрузки
      const modelsList = ['/3D/Scene.glb']; // Только базовая модель
      
      // Запускаем предварительную загрузку через сервис
      await preloadService.preloadModels(
        modelsList,
        // Обработчик прогресса
        (progressPercent: number) => {
          setProgress(Math.min(10 + Math.floor(progressPercent * 0.9), 100));
          saveState(progressPercent, loadedModels.current);
        },
        // Обработчик завершения
        () => {
          setProgress(100);
          setMessage(LOADING_MESSAGES.COMPLETE);
          saveState(100, loadedModels.current);
          
          // Завершаем загрузку даже если что-то не загрузилось
          handleLoadingComplete();
        }
      ).catch((error: any) => {
        console.warn('Ошибка загрузки моделей, но продолжаем работу:', error);
        
        // При любой ошибке все равно продолжаем
        setProgress(100);
        setMessage(LOADING_MESSAGES.COMPLETE);
        
        // Небольшая задержка перед завершением
        handleLoadingComplete();
      });
    } catch (error) {
      console.error('Ошибка инициализации загрузки:', error);
      setMessage('Критическая ошибка загрузки!');
      
      // При критической ошибке все равно пытаемся продолжить через 3 секунды
      handleLoadingComplete();
    }
  };

  const handleLoadingComplete = () => {
    if (loadingComplete.current) return;

    // Пропускаем проверку для всех, кроме обычных пользователей
    if (user && user.role !== 'user') {
      loadingComplete.current = true;
      completeInitialLoad();
      if (onLoadingComplete) {
        onLoadingComplete();
      }
      return;
    }

    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
    if (!/android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase())) {
      setIsDesktop(true);
    } else {
      loadingComplete.current = true;
      completeInitialLoad();
      if (onLoadingComplete) {
        onLoadingComplete();
      }
    }
  };

  useEffect(() => {
    // Загружаем сохраненное состояние
    loadSavedState().then(() => {
      // Сначала проверяем авторизацию
      setMessage(LOADING_MESSAGES.AUTH);

      // После проверки авторизации запускаем загрузку моделей
      if (!authLoading) {
        // Небольшая задержка перед началом загрузки моделей
        setTimeout(() => {
          initializeLoading();
        }, 500);
      }
    });
    
    // Интеграция с Telegram
    if ((window as any).Telegram?.WebApp) {
      (window as any).Telegram.WebApp.ready();
      (window as any).Telegram.WebApp.expand();
      
      // Отключаем кнопку "Назад" на время загрузки
      if ((window as any).Telegram.WebApp.BackButton) {
        (window as any).Telegram.WebApp.BackButton.hide();
      }
    }

    // Сохраняем прогресс при закрытии компонента
    return () => {
      if (!loadingComplete.current) {
        saveState(progress, loadedModels.current);
      }
    };
  }, [authLoading]);

  // Подключаем к Telegram WebApp изменения прогресса
  useEffect(() => {
    if ((window as any).Telegram?.WebApp?.MainButton) {
      // Всегда скрываем кнопку во время загрузки
      (window as any).Telegram.WebApp.MainButton.hide();
      
      // Автоматически продолжаем после завершения загрузки
      if (progress >= 100) {
        if (!loadingComplete.current) {
          handleLoadingComplete();
        }
      }
    }
  }, [progress, onLoadingComplete]);

  if (isDesktop) {
    return <DesktopRedirect />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-[#121212] text-white fixed top-0 left-0 z-[9999]">
      <div className="mb-6">
        <img
          src="/icons/LoadingLogo.svg"
          alt="FCK FSH"
          className="w-[250px] animate-pulse"
        />
      </div>
      <p className="text-xl mb-2 font-gill-light">{message}</p>
      <div className="w-[250px] h-[10px] bg-[#333] rounded-md overflow-hidden">
        <div
          className="h-full bg-white transition-all duration-300 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
