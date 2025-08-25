import { useEffect } from 'react';
// Telegram initializer removed - not needed for mini apps

const Layout = ({ children }) => {
  // Telegram WebApp initialization removed

  return (
    <div className="min-h-screen bg-[#e2e2e2]">
      <div className="container mx-auto">
        {children}
      </div>
    </div>
  );
};

export default Layout;