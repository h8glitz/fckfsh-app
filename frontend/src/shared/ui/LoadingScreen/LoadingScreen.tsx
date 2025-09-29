import React, { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';
import { Logo, Spinner } from '@/shared/ui';
// @ts-ignore - временно до миграции
import DesktopRedirect from '../../../components/DesktopRedirect';

export interface LoadingScreenProps {
  initialProgress?: number;
  onLoadingComplete?: () => void;
  showDesktopRedirect?: boolean;
}

const LOADING_MESSAGES = {
  INIT: 'Инициализация приложения...',
  AUTH: 'Проверка авторизации...',
  MODELS: 'Загрузка 3D моделей...',
  TEXTURES: 'Загрузка текстур...',
  ITEMS: 'Загрузка предметов гардероба...',
  COMPLETE: 'Загрузка завершена!'
};

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  initialProgress = 0,
  onLoadingComplete,
  showDesktopRedirect = true,
}) => {
  const [progress, setProgress] = useState(initialProgress);
  const [message, setMessage] = useState(LOADING_MESSAGES.INIT);
  const [isDesktop, setIsDesktop] = useState(false);
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  useEffect(() => {
    // Проверяем, не десктоп ли это
    if (showDesktopRedirect && user?.role === 'user') {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
      if (!/android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase())) {
        setIsDesktop(true);
        return;
      }
    }

    // Симуляция загрузки
    const loadingSteps = [
      { progress: 20, message: LOADING_MESSAGES.AUTH, delay: 300 },
      { progress: 40, message: LOADING_MESSAGES.MODELS, delay: 500 },
      { progress: 60, message: LOADING_MESSAGES.TEXTURES, delay: 400 },
      { progress: 80, message: LOADING_MESSAGES.ITEMS, delay: 300 },
      { progress: 100, message: LOADING_MESSAGES.COMPLETE, delay: 200 },
    ];

    let currentStep = 0;

    const executeStep = () => {
      if (currentStep < loadingSteps.length) {
        const step = loadingSteps[currentStep];
        setProgress(step.progress);
        setMessage(step.message);
        
        if (step.progress === 100) {
          setTimeout(() => {
            onLoadingComplete?.();
          }, step.delay);
        } else {
          setTimeout(() => {
            currentStep++;
            executeStep();
          }, step.delay);
        }
      }
    };

    // Начинаем загрузку после авторизации
    if (!authLoading) {
      setTimeout(executeStep, 100);
    }

    // Интеграция с Telegram WebApp
    if ((window as any).Telegram?.WebApp) {
      (window as any).Telegram.WebApp.ready();
      (window as any).Telegram.WebApp.expand();
      
      if ((window as any).Telegram.WebApp.BackButton) {
        (window as any).Telegram.WebApp.BackButton.hide();
      }

      if ((window as any).Telegram.WebApp.MainButton) {
        (window as any).Telegram.WebApp.MainButton.hide();
      }
    }
  }, [authLoading, onLoadingComplete, showDesktopRedirect, user?.role]);

  if (isDesktop && showDesktopRedirect) {
    return <DesktopRedirect />;
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-[#121212] text-white fixed top-0 left-0 z-[9999]">
      <div className="mb-6">
        <Logo size="large" animated />
      </div>
      
      <p className="text-xl mb-4 font-gill-light">{message}</p>
      
      <div className="w-[250px] h-[10px] bg-[#333] rounded-md overflow-hidden mb-4">
        <div
          className="h-full bg-white transition-all duration-300 ease-in-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <Spinner color="white" size="medium" />
    </div>
  );
};

// Хук для управления загрузкой
export const useLoadingState = () => {
  const [isLoading, setIsLoading] = useState(true);
  
  const completeLoading = () => {
    setIsLoading(false);
  };

  return {
    isLoading,
    completeLoading,
  };
};