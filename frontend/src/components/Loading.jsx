import React, { useState, useEffect, useRef } from 'react';
import * as BABYLON from '@babylonjs/core';
import { useAuth } from '../context/AuthContext';
import { useModels } from '../context/ModelContext';
import { preloadService } from '../services/api';

// Глобальная переменная для отслеживания завершения загрузки
let initialLoadingComplete = false;

const LOADING_MESSAGES = {
  INIT: 'Инициализация приложения...',
  AUTH: 'Проверка авторизации...',
  MODELS: 'Загрузка 3D моделей...',
  TEXTURES: 'Загрузка текстур...',
  ITEMS: 'Загрузка предметов гардероба...',
  COMPLETE: 'Загрузка завершена!'
};

// Список моделей для предварительной загрузки (пути относительно public)
const PRELOAD_MODELS = [
  '/3D/Scene.glb',
  // Здесь можно добавить другие базовые модели из public
];

// Максимальное количество попыток загрузки
const MAX_RETRY_COUNT = 2;

const Loading = ({ initialProgress = 0, onLoadingComplete }) => {
  // Если загрузка уже завершена, сразу вызываем onLoadingComplete и не рендерим компонент
  useEffect(() => {
    if (initialLoadingComplete && onLoadingComplete) {
      onLoadingComplete();
      return;
    }
  }, [onLoadingComplete]);

  // Если загрузка уже завершена, не рендерим компонент
  if (initialLoadingComplete) {
    return null;
  }

  const [progress, setProgress] = useState(initialProgress);
  const [message, setMessage] = useState(LOADING_MESSAGES.INIT);
  const [loadingErrors, setLoadingErrors] = useState([]);
  const [retryCount, setRetryCount] = useState(0);
  const loadedModels = useRef(new Map());
  const { isAuthenticated, loading: authLoading } = useAuth();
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
          savedState.loadedModels.forEach(model => {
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
  const saveState = async (currentProgress, loadedAssets = []) => {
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
        (progressPercent) => {
          setProgress(Math.min(10 + Math.floor(progressPercent * 0.9), 100));
          saveState(progressPercent, loadedModels.current);
        },
        // Обработчик завершения
        (failedModels) => {
          setProgress(100);
          setMessage(LOADING_MESSAGES.COMPLETE);
          saveState(100, loadedModels.current);
          
          // Завершаем загрузку даже если что-то не загрузилось
          setTimeout(() => {
            loadingComplete.current = true;
            initialLoadingComplete = true; // Устанавливаем глобальный флаг
            completeInitialLoad();
            if (onLoadingComplete) {
              onLoadingComplete();
            }
          }, 1000);
        }
      ).catch(error => {
        console.warn('Ошибка загрузки моделей, но продолжаем работу:', error);
        
        // При любой ошибке все равно продолжаем
        setProgress(100);
        setMessage(LOADING_MESSAGES.COMPLETE);
        
        // Небольшая задержка перед завершением
        setTimeout(() => {
          loadingComplete.current = true;
          initialLoadingComplete = true; // Устанавливаем глобальный флаг
          completeInitialLoad();
          if (onLoadingComplete) {
            onLoadingComplete();
          }
        }, 1000);
      });
    } catch (error) {
      console.error('Ошибка инициализации загрузки:', error);
      setMessage('Критическая ошибка загрузки!');
      
      // При критической ошибке все равно пытаемся продолжить через 3 секунды
      setTimeout(() => {
        initialLoadingComplete = true; // Устанавливаем глобальный флаг
        if (onLoadingComplete) {
          onLoadingComplete();
        }
      }, 3000);
    }
  };

  // Функция для повторной загрузки проблемных моделей
  const retryLoading = async (failedModels) => {
    setMessage(`Повторная попытка загрузки... (${retryCount + 1}/${MAX_RETRY_COUNT})`);
    
    try {
      await preloadService.preloadModels(
        failedModels,
        // Обработчик прогресса
        (progressPercent) => {
          // Оставляем текущий прогресс как есть или немного увеличиваем
          const newProgress = Math.max(progress, 10 + Math.floor(progressPercent * 0.9));
          setProgress(newProgress);
          saveState(newProgress, loadedModels.current);
        },
        // Обработчик завершения
        () => {
          setProgress(100);
          setMessage(LOADING_MESSAGES.COMPLETE);
          saveState(100, loadedModels.current);
          
          // Задержка перед завершением
          setTimeout(() => {
            loadingComplete.current = true;
            initialLoadingComplete = true; // Устанавливаем глобальный флаг
            
            // Помечаем загрузку как завершенную в контексте
            completeInitialLoad();
            
            if (onLoadingComplete) {
              onLoadingComplete();
            }
          }, 1000);
        }
      );
    } catch (error) {
      console.error('Ошибка при повторной загрузке моделей:', error);
      
      // Если достигнут максимум попыток, показываем ошибку
      if (retryCount >= MAX_RETRY_COUNT) {
        setMessage('Не удалось загрузить все ресурсы. Продолжить?');
        // Позволяем пользователю продолжить даже с ошибками после макс. попыток
        setTimeout(() => {
          initialLoadingComplete = true; // Устанавливаем глобальный флаг
          if (!loadingComplete.current && onLoadingComplete) {
            onLoadingComplete();
          }
        }, 3000);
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
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
      
      // Отключаем кнопку "Назад" на время загрузки
      if (window.Telegram.WebApp.BackButton) {
        window.Telegram.WebApp.BackButton.hide();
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
    if (window.Telegram?.WebApp?.MainButton) {
      // Всегда скрываем кнопку во время загрузки
      window.Telegram.WebApp.MainButton.hide();
      
      // Автоматически продолжаем после завершения загрузки
      if (progress >= 100) {
        setTimeout(() => {
          initialLoadingComplete = true; // Устанавливаем глобальный флаг
          if (!loadingComplete.current && onLoadingComplete) {
            onLoadingComplete();
          }
        }, 1500);
      }
    }
  }, [progress, onLoadingComplete]);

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
      {loadingErrors.length > 0 && retryCount >= MAX_RETRY_COUNT && (
        <p className="text-red-500 text-sm mb-2">
          Не удалось загрузить некоторые ресурсы
        </p>
      )}
      <div className="w-[250px] h-[10px] bg-[#333] rounded-md overflow-hidden">
        <div 
          className="h-full bg-white transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <p className="text-sm mt-2 text-gray-400">{progress}%</p>
    </div>
  );
};

export default Loading;
