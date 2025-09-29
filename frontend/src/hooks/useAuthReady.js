import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';

/**
 * Хук для определения готовности авторизации
 * Возвращает true когда:
 * - Пользователь авторизован (есть токен и данные пользователя)
 * - ИЛИ процесс проверки авторизации завершен (loading = false)
 */
export const useAuthReady = () => {
  const { isAuthenticated, loading, token, user } = useAuth();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Считаем, что авторизация готова, если:
    // 1. Загрузка завершена и пользователь не авторизован
    // 2. Пользователь авторизован (есть токен и данные пользователя)
    if (!loading) {
      if (isAuthenticated && token && user) {
        setIsReady(true);
      } else if (!isAuthenticated) {
        // Если загрузка завершена и пользователь не авторизован
        setIsReady(false);
      }
    }
  }, [loading, isAuthenticated, token, user]);

  return { isReady, isAuthenticated, loading };
};