import React, { useEffect } from 'react';
import { initTelegramWebApp } from '@/utils/telegramInitializer';
import { LayoutProps } from '../model/types';

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  useEffect(() => {
    // Инициализируем Telegram WebApp для извлечения реферального кода
    initTelegramWebApp();
  }, []);

  return (
    <div className="min-h-screen bg-[#e2e2e2]">
      <div className="container mx-auto">
        {children}
      </div>
    </div>
  );
};
