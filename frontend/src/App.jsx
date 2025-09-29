import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/features/auth';
import { getReferralCode, clearReferralCode, initTelegramWebApp } from './utils/telegramInitializer';
import { authService } from './services/api';
import { Layout } from '@/widgets/layout';
import { Footer } from '@/widgets/Footer';
import Main from './components/Main';
import { Menu } from '@/widgets/menu';
import { FriendsPage } from '@/features/friends';
import News from './components/NewsComponents/News';
import NewsDetails from './components/NewsComponents/NewsDetails';
import BrandSelectionPage from './components/BrandComponents/BrandSelectionPage';
import CreateBrandPage from './components/BrandComponents/CreateBrandPage';
import BrandPage from './components/BrandComponents/BrandPage';
import BrandSelected from './components/BrandComponents/BrandSelected';
import MemberRequest from './components/BrandComponents/MemberRequest';
import { ShopPage } from '@/features/shop';
import { GamesPage, MatchGame, TyperGame, GemFeverGame } from '@/features/games';
import Exchange from './components/ExchangeComponents/Exchange';
import { ShowListPage } from '@/features/shows';
import StagesShow from './components/ShowComponents/StagesShow';
import ShowStage from './components/ShowComponents/ShowStage';
import ShowResults from './components/ShowComponents/ShowResults';
import MiniGamesPage from './components/BrandComponents/BrandGames';
import { SettingsProvider } from './context/SettingsContextMigration';
import { SettingsProvider as AppSettingsProvider } from '@/features/app-settings';
import { AuthProvider } from '@/features/auth';
import { ModelProvider } from './context/ModelContextMigration';
import { DataProvider } from './context/DataContextMigration';
import { DataCacheProvider } from '@/features/data-cache';
import { ModelsProvider } from '@/features/3d-models';
import { Fragment } from 'react';
import AdminPage from './components/AdminPage'; // компонент админ-панели
import Loading from './components/Loading'; // Импортируем новый загрузочный экран

import TelegramAnalytics from '@telegram-apps/analytics'

console.log('Инициализация аналитики Telegram...');
TelegramAnalytics.init({
   token: 'eyJhcHBfbmFtZSI6ImZja19mYXNoaW9uIiwiYXBwX3VybCI6Imh0dHBzOi8vdC5tZS9mY2tmc2hib3QiLCJhcHBfZG9tYWluIjoiaHR0cHM6Ly90Z2Zja2ZzaGFwcC5ydS8ifQ==!QhLM3eXj6/TxJbUkW270Ugogqkq8pfVZLUmhv6Cp3so=',
   appName: 'FCK FASHION',
});
console.log('Аналитика Telegram успешно инициализирована.');

// Импорт страниц
// const Shop = () => <div className="p-4">Магазин</div>;
const Friends = () => <div className="p-4">Друзья</div>;
// const Games = () => <div className="p-4">Игры</div>;
const Settings = () => <div className="p-4">Настройки</div>;

// Проверка, были ли ресурсы уже загружены ранее
const checkPreviousLoading = () => {
  try {
    const savedData = localStorage.getItem('modelLoadingState');
    if (savedData) {
      const data = JSON.parse(savedData);
      // Если загрузка была завершена полностью и прошло менее 24 часов
      if (data.progress === 100 && Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
        return true;
      }
    }
    return false;
  } catch (e) {
    console.error('Ошибка при проверке предыдущей загрузки:', e);
    return false;
  }
};

// Компонент для обработки маршрута Telegram Mini App
const TelegramEntrypoint = () => {
  // Этот компонент выполняет только перенаправление
  // Фактическая логика инициализации выполняется в Layout
  return <Navigate to="/" replace />;
};

function AppContent() {
  const location = useLocation();
  const { loginByTelegramId, isAuthenticated, loading } = useAuth();
  const [authAttempted, setAuthAttempted] = useState(false);
  const hideFooterRoutes = ['/news-details', '/brand', '/brand-selected', '/match', '/typer', '/gemfever', '/show-stage', '/show-results'];
  // Состояние для загрузочного экрана
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  
  // Проверка, является ли текущий путь страницей бренда с ID
  const shouldHideFooter = hideFooterRoutes.includes(location.pathname) ||
                           location.pathname.startsWith('/brand/') ||
                           location.pathname.startsWith('/show-stage/');

  // Обработчик завершения загрузки
  const handleLoadingComplete = useCallback(() => {
    setIsInitialLoading(false);
    
    // Инициализация Telegram WebApp после загрузки
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.ready();
      window.Telegram.WebApp.expand();
    }
  }, []);

  useEffect(() => {
    const handleTelegramAuth = async () => {
      // Авторизуемся только если еще не аутентифицированы и не пытались авторизоваться
      if (!isAuthenticated && !authAttempted && !loading && window.Telegram && window.Telegram.WebApp) {
        try {
          setAuthAttempted(true);
          const tg = window.Telegram.WebApp;
          tg.ready();
          
          // Сначала инициализируем Telegram WebApp для обработки реферального кода
          const initResult = initTelegramWebApp();
          console.log('Результат инициализации Telegram WebApp:', initResult);
          
          if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
            const { id, username, first_name, last_name, photo_url, language_code, is_premium } = tg.initDataUnsafe.user;
            
            // Получаем реферальный код после инициализации
            const referralCode = getReferralCode();
            console.log('Реферальный код при авторизации:', referralCode);
            console.log('Telegram initDataUnsafe:', tg.initDataUnsafe);
            console.log('Start param:', tg.initDataUnsafe?.start_param);
            
            await loginByTelegramId(id, username, {
              firstName: first_name,
              lastName: last_name,
              photoUrl: photo_url,
              languageCode: language_code,
              isPremium: is_premium,
              referralCode: referralCode // Передаем реферальный код
            });
          } else {
            console.warn('Данные пользователя Telegram не найдены, вход не выполнен.');
          }
        } catch (error) {
          console.error("Ошибка автоматической авторизации через Telegram:", error);
        }
      }
    };
    
    // Небольшая задержка перед попыткой авторизации
    const timer = setTimeout(handleTelegramAuth, 100);
    return () => clearTimeout(timer);
  }, [isAuthenticated, loginByTelegramId, authAttempted, loading]);

  // Очистка реферального кода после успешной авторизации
  useEffect(() => {
    if (isAuthenticated) {
      const referralCode = getReferralCode();
      if (referralCode) {
        console.log('Очищаем реферальный код после авторизации');
        clearReferralCode();
        
        // Показываем уведомление пользователю
        if (window.Telegram?.WebApp?.showAlert) {
          window.Telegram.WebApp.showAlert('🎉 Вы успешно присоединились по приглашению друга!');
        }
      }
    }
  }, [isAuthenticated]);

  // Если идет загрузка, показываем загрузочный экран
  if (isInitialLoading) {
    return <Loading onLoadingComplete={handleLoadingComplete} />;
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Main />} />
        <Route path="/app" element={<TelegramEntrypoint />} /> {/* Специальный маршрут для Telegram Mini App */}
        <Route path="/main" element={<Main />} />
        <Route path="/news" element={<News />} />
        <Route path="/news-details" element={<NewsDetails />} /> {/* 👈 добавили маршрут для деталей новости */}
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/games" element={<GamesPage />} />
        <Route path="/exchange" element={<Exchange />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/brand-selection" element={<BrandSelectionPage />} />
        <Route path="/create-brand" element={<CreateBrandPage />} />
        <Route path="/brand/:brandId" element={<BrandPage />} />
        <Route path="/brand/" element={<BrandPage />} />
        <Route path="/brand-selected" element={<BrandSelected />} />
        <Route path="/brand-invites/:brandId" element={<MemberRequest />} />
        <Route path="/brand-invites" element={<MemberRequest />} />
        <Route path="/shows" element={<ShowListPage />} />
        <Route path="/showlist" element={<ShowListPage />} />
        <Route path="/stagesshow" element={<StagesShow />} />
        <Route path="/show-stage/:participationId" element={<ShowStage />} />
        <Route path="/show-results" element={<ShowResults />} />
        <Route path="/minigames" element={<MiniGamesPage />} />
        <Route path="/match" element={<MatchGame />} />
        <Route path="/typer" element={<TyperGame />} />
        <Route path="/gemfever" element={<GemFeverGame />} />
        <Route path="/admin" element={<AdminPage />} /> {/* маршрут админ-панели */}
      </Routes>
      {!shouldHideFooter && <Footer />} {/* 👈 Футер показывается только там, где нужно */}
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppSettingsProvider>
          <ModelsProvider>
            <DataCacheProvider>
              <DataProvider>
                <SettingsProvider>
                  <ModelProvider>
                    <AppContent />
                  </ModelProvider>
                </SettingsProvider>
              </DataProvider>
            </DataCacheProvider>
          </ModelsProvider>
        </AppSettingsProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
