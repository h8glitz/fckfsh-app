import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '@/features/auth/model/useAuth';

// Получаем базовый URL для Socket.IO (без /api)
const getSocketUrl = () => {
  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  // Убираем /api из конца URL для WebSocket
  return apiUrl.replace(/\/api\/?$/, '');
};

const SOCKET_URL = getSocketUrl();

interface SocketHookReturn {
  socket: Socket | null;
  isConnected: boolean;
  error: string | null;
}

/**
 * Хук для работы с WebSocket соединением
 */
export const useSocket = (): SocketHookReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const { token } = useAuth();

  useEffect(() => {
    if (!token) {
      return;
    }

    // Используем polling для production (через Cloudflare Tunnel)
    // WebSocket для localhost
    const isProduction = SOCKET_URL.includes('asdajfjasdasldal.ru');

    // Создаем подключение
    const socket = io(SOCKET_URL, {
      path: '/socket.io/',
      auth: {
        token: token
      },
      transports: isProduction ? ['polling'] : ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 10000,
      reconnectionAttempts: 5,
      timeout: 10000,
      autoConnect: true,
      forceNew: false,
      upgrade: false
    });

    socketRef.current = socket;

    // Обработчики событий подключения
    // Счетчик ошибок
    let errorCount = 0;
    
    socket.on('connect', () => {
      setIsConnected(true);
      setError(null);
      errorCount = 0;
    });
    
    socket.on('connect_error', (error) => {
      errorCount++;
      if (errorCount === 1) {
        console.warn('[Socket] Connection failed:', error.message);
      }
      setError(error.message);
      setIsConnected(false);
      
      if (errorCount >= 3) {
        socket.disconnect();
      }
    });

    socket.on('connected', () => {
      // Server confirmed connection
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('error', (err) => {
      setError(err.message || 'Unknown socket error');
    });

    // Очистка при размонтировании
    return () => {
      socket.off('connect');
      socket.off('connected');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('error');
      socket.disconnect();
    };
  }, [token]);

  return {
    socket: socketRef.current,
    isConnected,
    error
  };
};

