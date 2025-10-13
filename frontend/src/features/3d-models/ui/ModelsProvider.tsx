import { useEffect } from 'react';
import { modelsStore } from '../model/modelsStore';

interface ModelsProviderProps {
  children: React.ReactNode;
}

export function ModelsProvider({ children }: ModelsProviderProps) {
  // Очистка при размонтировании
  useEffect(() => {
    return () => {
      // Опционально: очищаем все модели при размонтировании провайдера
      // modelsStore.getState().reset();
    };
  }, []);
  
  // Провайдер не нужен для Zustand, но оставляем для консистентности с другими features
  return <>{children}</>;
}