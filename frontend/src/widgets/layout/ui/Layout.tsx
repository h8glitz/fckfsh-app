import React, { useEffect } from 'react';
import { initTelegramWebApp } from '@/utils/telegramInitializer';
import { LayoutProps } from '../model/types';

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  useEffect(() => {
    // Инициализируем Telegram WebApp для извлечения реферального кода
    initTelegramWebApp();
  }, []);

  return (
    <div className="min-h-screen bg-telegram-background w-full">
      {/* Padding-bottom: 120px для footer (90px высота + 15px отступ снизу + 15px дополнительно) */}
      <div className="w-full">
        {children}
      </div>
    </div>
  );
};
