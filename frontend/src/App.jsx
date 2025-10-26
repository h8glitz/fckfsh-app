import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/features/auth';
import {
  getReferralCode,
  clearReferralCode,
  initTelegramWebApp,
} from './utils/telegramInitializer';
import { authService } from './services/api';
import { Layout } from '@/widgets/layout';
import { Footer } from '@/widgets/Footer';
import { HomePage } from '@/pages/home';
import { Menu } from '@/widgets/menu';
import { FriendsPage } from '@/features/friends';
import { NewsPage, NewsDetailsPage } from '@/features/news';
import { SentryErrorBoundary } from '@/shared/lib/sentry';
import {
  BrandSelectionPage,
  CreateBrandPage,
  BrandPage,
  BrandSelectedPage,
  MemberRequestPage,
} from '@/features/brand';
import { ShopPage } from '@/features/shop';
import { GamesPage, MatchGame, TyperGame, GemFeverGame } from '@/features/games';
import { ExchangePage } from '@/features/exchange';
import { ShowListPage, StagesShowPage, ShowStagePage, ShowResultsPage } from '@/features/shows';
import { MiniGamesPage } from '@/features/brand';
import { SettingsProvider as AppSettingsProvider } from '@/features/app-settings';
import { AuthProvider } from '@/features/auth';
import { DataCacheProvider } from '@/features/data-cache';
import { ModelsProvider } from '@/features/3d-models';
import { Fragment } from 'react';
import { AdminPage } from '@/pages/admin'; // компонент админ-панели (FSD)
import { Loading } from '@/shared/ui/loading'; // FSD-compliant loading screen
import { ThemeProvider } from '@/app/providers/ThemeProvider';

import TelegramAnalytics from '@telegram-apps/analytics';

console.log('Инициализация аналитики Telegram...');
TelegramAnalytics.init({
  token:
    'eyJhcHBfbmFtZSI6ImZja19mYXNoaW9uIiwiYXBwX3VybCI6Imh0dHBzOi8vdC5tZS9mY2tmc2hib3QiLCJhcHBfZG9tYWluIjoiaHR0cHM6Ly90Z2Zja2ZzaGFwcC5ydS8ifQ==!QhLM3eXj6/TxJbUkW270Ugogqkq8pfVZLUmhv6Cp3so=',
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
  const hideFooterRoutes = [
    '/news/',
    '/brand',
    '/brand-selected',
    '/match',
    '/typer',
    '/gemfever',
    '/show-stage',
    '/show-results',
  ];
  // Состояние для загрузочного экрана
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // Проверка, является ли текущий путь страницей бренда с ID
  const shouldHideFooter =
    hideFooterRoutes.includes(location.pathname) ||
    location.pathname.startsWith('/brand/') ||
    location.pathname.startsWith('/news/') ||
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
      if (
        !isAuthenticated &&
        !authAttempted &&
        !loading &&
        window.Telegram &&
        window.Telegram.WebApp
      ) {
        try {
          setAuthAttempted(true);
          const tg = window.Telegram.WebApp;
          tg.ready();

          // Сначала инициализируем Telegram WebApp для обработки реферального кода
          const initResult = initTelegramWebApp();
          console.log('Результат инициализации Telegram WebApp:', initResult);

          if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
            const { id, username, first_name, last_name, photo_url, language_code, is_premium } =
              tg.initDataUnsafe.user;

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
              referralCode: referralCode, // Передаем реферальный код
            });
          } else {
            console.warn('Данные пользователя Telegram не найдены, вход не выполнен.');
          }
        } catch (error) {
          console.error('Ошибка автоматической авторизации через Telegram:', error);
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
        <Route path="/" element={<HomePage />} />
        <Route path="/app" element={<TelegramEntrypoint />} />{' '}
        {/* Специальный маршрут для Telegram Mini App */}
        <Route path="/main" element={<HomePage />} />
        <Route path="/news" element={<NewsPage />} />
        <Route path="/news/:id" element={<NewsDetailsPage />} />{' '}
        {/* 👈 добавили маршрут для деталей новости */}
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/games" element={<GamesPage />} />
        <Route path="/exchange" element={<ExchangePage />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/brand-selection" element={<BrandSelectionPage />} />
        <Route path="/create-brand" element={<CreateBrandPage />} />
        <Route path="/brand/:brandId" element={<BrandPage />} />
        <Route path="/brand/" element={<BrandPage />} />
        <Route path="/brand-selected" element={<BrandSelectedPage />} />
        <Route path="/brand-invites/:brandId" element={<MemberRequestPage />} />
        <Route path="/brand-invites" element={<MemberRequestPage />} />
        <Route path="/shows" element={<ShowListPage />} />
        <Route path="/showlist" element={<ShowListPage />} />
        <Route path="/stagesshow" element={<StagesShowPage />} />
        <Route path="/show-stage/:participationId" element={<ShowStagePage />} />
        <Route path="/show-results" element={<ShowResultsPage />} />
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
    <SentryErrorBoundary
      fallback={({ error, resetError }) => (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '100vh',
            padding: '20px',
            backgroundColor: '#000',
            color: '#fff',
          }}
        >
          <h1>Что-то пошло не так</h1>
          <p>Мы получили уведомление об ошибке и скоро её исправим.</p>
          <button
            onClick={resetError}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#007AFF',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer',
            }}
          >
            Попробовать снова
          </button>
        </div>
      )}
      showDialog={false}
    >
      <ThemeProvider>
        <Router>
          <AuthProvider>
            <AppSettingsProvider>
              <ModelsProvider>
                <DataCacheProvider>
                  <AppContent />
                </DataCacheProvider>
              </ModelsProvider>
            </AppSettingsProvider>
          </AuthProvider>
        </Router>
      </ThemeProvider>
    </SentryErrorBoundary>
  );
}

export default App;
