import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import { authService } from './api';
import { canAttemptAuth, extractTelegramUserData, extractReferralCode, logAuthState } from './utils/authUtils';
import Layout from './components/Layout';
import Footer from './components/Footer';
import Main from './components/Main';
import Menu from './components/Menu';
import FriendsPage from './components/Friends';
import News from './components/NewsComponents/News';
import NewsDetails from './components/NewsComponents/NewsDetails';
import BrandSelectionPage from './components/BrandComponents/BrandSelectionPage';
import CreateBrandPage from './components/BrandComponents/CreateBrandPage';
import BrandPage from './components/BrandComponents/BrandPage';
import BrandSelected from './components/BrandComponents/BrandSelected';
import MemberRequest from './components/BrandComponents/MemberRequest';
import Shop from './components/ShopComponents/Shop';
import Games from './components/GameComponents/Games';
import Exchange from './components/ExchangeComponents/Exchange';
import ShowList from './components/ShowComponents/ShowList';
import StagesShow from './components/ShowComponents/StagesShow';
import ShowStage from './components/ShowComponents/ShowStage';
import ShowResults from './components/ShowComponents/ShowResults';
import MiniGamesPage from './components/BrandComponents/BrandGames';
import Match from './components/GameComponents/Match';
import Typer from './components/GameComponents/Typer';
import GamFever from './components/GameComponents/GamFever';
import { SettingsProvider } from './context/SettingsContext';
import { AuthProvider } from './context/AuthContext';
import { ModelProvider } from './context/ModelContext';
import { DataProvider } from './context/DataContext';
import { Fragment } from 'react';
import AdminPage from './components/AdminPage'; // компонент админ-панели
import Loading from './components/Loading'; // Импортируем новый загрузочный экран

import TelegramAnalytics from '@telegram-apps/analytics'

try {
  TelegramAnalytics.init({
    token: 'eyJhcHBfbmFtZSI6ImZja19mYXNoaW9uIiwiYXBwX3VybCI6Imh0dHBzOi8vdC5tZS9mY2tmc2hib3QiLCJhcHBfZG9tYWluIjoiaHR0cHM6Ly90Z2Zja2ZzaGFwcC5ydS8ifQ==!QhLM3eXj6/TxJbUkW270Ugogqkq8pfVZLUmhv6Cp3so=',
    appName: 'FCK FASHION',
  });
} catch (err) {
}

// Импорт страниц
// const Shop = () => <div className="p-4">Магазин</div>;
const Friends = () => <div className="p-4">Друзья</div>;
// const Games = () => <div className="p-4">Игры</div>;
const Settings = () => <div className="p-4">Настройки</div>;


// Компонент для обработки маршрута Telegram Mini App
const TelegramEntrypoint = () => {
  // Этот компонент выполняет только перенаправление
  // Фактическая логика инициализации выполняется в Layout
  return <Navigate to="/" replace />;
};

function AppContent() {
  const location = useLocation();
  const { loginByTelegramId, isAuthenticated, loading, isInitialized } = useAuth();
  const hideFooterRoutes = ['/news-details', '/brand', '/brand-selected', '/match', '/typer', '/gemfever', '/show-stage', '/show-results'];
  // Состояние для загрузочного экрана
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  // Флаг для предотвращения множественных попыток авторизации в рамках одной сессии
  const [hasAttemptedThisSession, setHasAttemptedThisSession] = useState(false);
  // Флаг для предотвращения одновременных вызовов авторизации
  const [isAuthInProgress, setIsAuthInProgress] = useState(false);
  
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
      // Предотвращаем одновременные вызовы авторизации
      if (isAuthInProgress) {
        console.log('⏭️ App: Авторизация уже выполняется, пропускаем');
        return;
      }
      
      console.log('🤖 App: Проверка возможности авторизации через Telegram WebApp');
      
      const authState = {
        isAuthenticated,

        loading,
        isInitialized,
        hasAttemptedThisSession
      };
      
      logAuthState(authState, 'App');
      
      if (canAttemptAuth(authState)) {
         console.log('✅ App: Все условия для авторизации выполнены, начинаем процесс');
         setHasAttemptedThisSession(true);
         setIsAuthInProgress(true);
         
         try {
          const tg = window.Telegram.WebApp;
          console.log('🔧 App: Инициализация Telegram WebApp');
          tg.ready();
          
          console.log('📱 App: Telegram WebApp готов, извлекаем данные пользователя');
          
          const userData = extractTelegramUserData();
          const referralCode = extractReferralCode();
          
          if (userData) {
            console.log('👤 App: Данные пользователя получены:', userData.username);
            if (referralCode) {
              console.log('🎁 App: Реферальный код найден:', referralCode);
            }
            
            console.log('🚀 App: Начинаем авторизацию пользователя через Telegram');
            await loginByTelegramId(userData.telegramId, userData.username, {
              ...userData,
              referralCode
            });
          } else {
             console.warn('⚠️ App: Данные пользователя Telegram не найдены');
           }
         } catch (error) {
          console.error('❌ App: Ошибка авторизации через Telegram:', error);
          // При ошибке сбрасываем флаги, чтобы можно было попробовать снова
          setHasAttemptedThisSession(false);
        } finally {
          setIsAuthInProgress(false);
        }
      } else {
        console.log('⏭️ App: Авторизация через Telegram пропущена - условия не выполнены');
      }
    };
    
    // Используем debounce для предотвращения частых вызовов
    const timer = setTimeout(handleTelegramAuth, 300);
    return () => clearTimeout(timer);
  }, [isAuthenticated, isInitialized, hasAttemptedThisSession, isAuthInProgress]);

  // Показываем уведомление о реферальном коде после успешной авторизации
  useEffect(() => {
    if (isAuthenticated && window.Telegram?.WebApp?.initDataUnsafe?.start_param) {
      const startParam = window.Telegram.WebApp.initDataUnsafe.start_param;
      let referralType = 'друга';
      
      // Определяем тип приглашения
      if (startParam.startsWith('brand_invite_')) {
        referralType = 'бренда';
      }
      
      // Показываем уведомление пользователю
      if (window.Telegram?.WebApp?.showAlert) {
        window.Telegram.WebApp.showAlert(`🎉 Вы успешно присоединились по приглашению ${referralType}!`);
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
        <Route path="/shop" element={<Shop />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/games" element={<Games />} />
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
        <Route path="/shows" element={<ShowList />} />
        <Route path="/showlist" element={<ShowList />} />
        <Route path="/stagesshow" element={<StagesShow />} />
        <Route path="/show-stage/:participationId" element={<ShowStage />} />
        <Route path="/show-results" element={<ShowResults />} />
        <Route path="/minigames" element={<MiniGamesPage />} />
        <Route path="/match" element={<Match />} />
        <Route path="/typer" element={<Typer />} />
        <Route path="/gemfever" element={<GamFever />} />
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
        <DataProvider>
          <SettingsProvider>
            <ModelProvider>
              <AppContent />
            </ModelProvider>
          </SettingsProvider>
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
