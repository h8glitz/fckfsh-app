import { useEffect } from 'react';
import { initTelegramWebApp } from '../utils/telegramInitializer';

const Layout = ({ children }) => {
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

export default Layout;