import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/features/auth';
import { useModels } from '../context/ModelContextMigration';
import { sceneManager } from '../services/sceneManager';
import { equipmentPreloader } from '../services/equipmentPreloader';
import DesktopRedirect from './DesktopRedirect';

const LOADING_MESSAGES = {
  INIT: 'Инициализация приложения...',
  AUTH: 'Проверка авторизации...',
  SCENE: 'Подготовка 3D-сцены...',
  AVATAR: 'Загрузка аватара...',
  EQUIPMENT: 'Предзагрузка экипировки...',
  COMPLETE: 'Загрузка завершена!'
};

const OptimizedLoading = ({ initialProgress = 0, onLoadingComplete }) => {
  const [progress, setProgress] = useState(initialProgress);
  const [message, setMessage] = useState(LOADING_MESSAGES.INIT);
  const [isDesktop, setIsDesktop] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { completeInitialLoad } = useModels();
  const loadingComplete = useRef(false);

  // Функция для обновления прогресса
  const updateProgress = (newProgress, newMessage) => {
    setProgress(Math.min(newProgress, 100));
    if (newMessage) setMessage(newMessage);
  };

  // Основная функция загрузки
  const initializeApp = async () => {
    try {
      // Шаг 1: Проверка авторизации (0-10%)
      updateProgress(5, LOADING_MESSAGES.AUTH);
      
      // Ждем завершения авторизации
      if (authLoading) {
        await new Promise(resolve => {
          const checkAuth = () => {
            if (!authLoading) {
              resolve();
            } else {
              setTimeout(checkAuth, 100);
            }
          };
          checkAuth();
        });
      }
      
      updateProgress(15, LOADING_MESSAGES.SCENE);
      
      // Шаг 2: Создание временного canvas для предзагрузки моделей (10-30%)
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 800;
      tempCanvas.height = 600;
      tempCanvas.style.display = 'none';
      document.body.appendChild(tempCanvas);
      
      // Инициализируем SceneManager с временным canvas
      await sceneManager.initialize(tempCanvas);
      updateProgress(25, LOADING_MESSAGES.AVATAR);
      
      // Шаг 3: Загрузка модели аватара (30-70%)
      await sceneManager.loadAvatar('/3D/Scene.glb');
      updateProgress(60, LOADING_MESSAGES.EQUIPMENT);
      
      // Шаг 4: Предзагрузка экипировки пользователя (70-90%)
      if (isAuthenticated && user?.id) {
        try {
          await equipmentPreloader.preloadCurrentUserEquipment(user.id);
          updateProgress(85, 'Подготовка данных...');
        } catch (error) {
          console.warn('Ошибка предзагрузки экипировки, продолжаем:', error);
          updateProgress(85, 'Завершение загрузки...');
        }
      } else {
        updateProgress(85, 'Завершение загрузки...');
      }
      
      // Шаг 5: Загрузка настроек освещения
      sceneManager.loadLightSettings();
      updateProgress(95, LOADING_MESSAGES.COMPLETE);
      
      // Удаляем временный canvas
      document.body.removeChild(tempCanvas);
      
      // Завершение
      updateProgress(100, LOADING_MESSAGES.COMPLETE);
      
      // Небольшая задержка для показа завершения
      setTimeout(() => {
        handleLoadingComplete();
      }, 500);
      
    } catch (error) {
      console.error('Ошибка инициализации приложения:', error);
      setHasError(true);
      setMessage('Ошибка загрузки. Попробуйте обновить страницу.');
      
      // Даже при ошибке пытаемся продолжить через несколько секунд
      setTimeout(() => {
        if (!loadingComplete.current) {
          handleLoadingComplete();
        }
      }, 3000);
    }
  };

  const handleLoadingComplete = () => {
    if (loadingComplete.current) return;

    // Проверяем устройство и роль пользователя
    const userAgent = navigator.userAgent || navigator.vendor || window.opera;
    const isDesktopDevice = !/android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());
    const isPrivilegedUser = user && ['admin', 'moderator', 'editor'].includes(user.role);
    
    if (!isDesktopDevice || isPrivilegedUser) {
      loadingComplete.current = true;
      
      // Уведомляем ModelContext о завершении загрузки
      completeInitialLoad();
      
      // Интеграция с Telegram
      if (window.Telegram?.WebApp) {
        window.Telegram.WebApp.ready();
        window.Telegram.WebApp.expand();
      }
      
      // Вызываем колбэк завершения
      if (onLoadingComplete) {
        onLoadingComplete();
      }
      
      console.log('Оптимизированная загрузка завершена успешно');
      
    } else {
      setIsDesktop(true);
    }
  };

  // Обработчик принудительного продолжения при ошибке
  const handleForceComplete = () => {
    if (hasError) {
      handleLoadingComplete();
    }
  };

  // Запуск инициализации при монтировании компонента
  useEffect(() => {
    // Небольшая задержка для плавности интерфейса
    const timer = setTimeout(() => {
      initializeApp();
    }, 300);
    
    return () => clearTimeout(timer);
  }, []);

  // Обработка изменений авторизации
  useEffect(() => {
    // Если авторизация изменилась во время загрузки, перезапускаем процесс
    if (!loadingComplete.current && !authLoading && progress < 50) {
      console.log('Авторизация изменилась, продолжаем загрузку');
    }
  }, [isAuthenticated, user?.id]);

  // Блокировка для десктопов
  if (isDesktop) {
    return <DesktopRedirect user={user} />;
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
      
      <p className="text-xl mb-2 font-gill-light text-center px-4">
        {message}
      </p>
      
      {hasError && (
        <div className="text-center mb-4">
          <p className="text-red-400 text-sm mb-2">
            Возможны проблемы с интернет-соединением
          </p>
          <button 
            onClick={handleForceComplete}
            className="bg-white text-black px-4 py-2 rounded-lg font-semibold"
          >
            Продолжить
          </button>
        </div>
      )}
      
      <div className="w-[250px] h-[10px] bg-[#333] rounded-md overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-white to-gray-300 transition-all duration-300 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      
      <p className="text-sm text-gray-400 mt-2">
        {Math.round(progress)}%
      </p>
      
      {/* Дополнительные индикаторы для отладки (только в dev режиме) */}
      {import.meta.env.DEV && (
        <div className="mt-4 text-xs text-gray-500 text-center">
          <p>Auth: {isAuthenticated ? '✓' : '✗'}</p>
          <p>User: {user?.id || 'None'}</p>
          <p>Scene: {sceneManager.isInitialized ? '✓' : '✗'}</p>
        </div>
      )}
    </div>
  );
};

export default OptimizedLoading;