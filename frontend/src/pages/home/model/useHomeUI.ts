import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import type { UIState, RewardState, CurrencyState } from './types';
import type { ExtendedUser, TranslationFunction, TelegramUser } from './extendedTypes';
import { getTelegramWebApp } from './telegramTypes';
// @ts-ignore - временно игнорируем ошибку до полной типизации API
import { userService, authService } from '@/services/api';
// @ts-ignore
import { useTranslation } from '@/utils/i18n';
// @ts-ignore
import { getTelegramUserData } from '@/utils/telegramInitializer';

export const useHomeUI = () => {
  const navigate = useNavigate();
  const { t } = useTranslation() as { t: TranslationFunction };
  const { user: authUser, updateUser, isAuthenticated } = useAuth();
  const user = authUser as ExtendedUser | null;

  const [uiState, setUIState] = useState<UIState>({
    showOverlay: false,
    showSettings: false,
    showInventory: false,
    showWardrobe: false,
    showAvatar: false,
    showLighting: false,
    showModalWindow: false,
  });

  const [rewardState, setRewardState] = useState<RewardState>({
    canClaim: false,
    nextRewardTime: null,
    rewardTimer: '',
    claimLoading: false,
  });

  const [userCurrency, setUserCurrency] = useState<CurrencyState>({
    coins: user?.coins || 0,
    donateCoins: user?.donate_coins || 0,
    isLoading: false,
  });

  const pressTimer = useRef<number | null>(null);
  const telegramUser = getTelegramUserData() as TelegramUser | null;

  // Определяем данные пользователя
  const displayName = user?.username || telegramUser?.username || 'user';
  const displayAvatar =
    user?.avatar || telegramUser?.photoUrl || '/static/icons/default-avatar.png';
  const userLevel = user?.level || 1;

  // Проверка доступности награды
  const checkRewardAvailability = async () => {
    try {
      const response = await userService.checkRewardStatus();
      setRewardState((prev) => ({
        ...prev,
        canClaim: response.canClaim,
        nextRewardTime:
          !response.canClaim && response.nextReward ? response.nextReward.timestamp : null,
      }));
    } catch (error) {
      console.error('Ошибка при проверке статуса награды:', error);
    }
  };

  // Обработчик получения награды
  const handleClaim = async () => {
    if (!rewardState.canClaim || rewardState.claimLoading) return;

    try {
      setRewardState((prev) => ({ ...prev, claimLoading: true }));
      const response = await userService.claimReward(t.language || 'en');

      if (response.success) {
        if (user) {
          updateUser({ ...user, coins: response.newBalance } as any);
          setUserCurrency((prev) => ({
            ...prev,
            coins: response.newBalance,
          }));
        }

        const webApp = getTelegramWebApp();
        if (webApp) {
          webApp.showPopup({
            title: t('claimSuccess'),
            message: response.message,
            buttons: [{ type: 'ok' }],
          });
        } else {
          alert(response.message);
        }

        setRewardState((prev) => ({
          ...prev,
          canClaim: false,
          nextRewardTime: response.nextRewardTime,
        }));
      }
    } catch (error: any) {
      console.error('Ошибка при получении награды:', error);

      let errorMessage = t('errorClaim');
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }

      const webApp = getTelegramWebApp();
      if (webApp) {
        const buttons = errorMessage.includes('@fckfsh')
          ? [{ id: 'go_to_channel', text: 'Перейти в канал' }]
          : [{ type: 'ok' as const }];

        webApp.showPopup(
          {
            title: t('error'),
            message: errorMessage,
            buttons: buttons,
          },
          (buttonId: string) => {
            if (buttonId === 'go_to_channel') {
              webApp.openTelegramLink('https://t.me/fckfsh');
            }
          }
        );
      } else {
        alert(errorMessage);
      }
    } finally {
      setRewardState((prev) => ({ ...prev, claimLoading: false }));
    }
  };

  // Управление таймером награды
  useEffect(() => {
    if (!rewardState.nextRewardTime) return;

    const updateTimer = () => {
      const now = Date.now();
      const timeLeft = rewardState.nextRewardTime! - now;

      if (timeLeft <= 0) {
        setRewardState((prev) => ({
          ...prev,
          canClaim: true,
          rewardTimer: '',
          nextRewardTime: null,
        }));
        return;
      }

      const hours = Math.floor(timeLeft / (1000 * 60 * 60));
      const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

      setRewardState((prev) => ({
        ...prev,
        rewardTimer: `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`,
      }));
    };

    updateTimer();
    const timerId = setInterval(updateTimer, 1000);

    return () => clearInterval(timerId);
  }, [rewardState.nextRewardTime]);

  // Проверка модального окна
  useEffect(() => {
    if (isAuthenticated) {
      const checkModalStatus = async () => {
        try {
          const response = await authService.getWelcomeModalStatus();
          if (!response.hasSeenWelcomeModal) {
            setUIState((prev) => ({ ...prev, showModalWindow: true }));
          }
        } catch (error) {
          console.error('Ошибка при получении статуса модального окна:', error);
        }
      };

      checkModalStatus();
    }
  }, [isAuthenticated]);

  // Обработчик закрытия модального окна
  const handleCloseModalWindow = async () => {
    try {
      await authService.updateWelcomeModalStatus();
      setUIState((prev) => ({ ...prev, showModalWindow: false }));
    } catch (error) {
      console.error('Ошибка при обновлении статуса модального окна:', error);
      setUIState((prev) => ({ ...prev, showModalWindow: false }));
    }
  };

  // Управление свайпами Telegram
  useEffect(() => {
    const webApp = getTelegramWebApp();
    if (webApp) {
      if (uiState.showWardrobe || uiState.showAvatar) {
        webApp.disableVerticalSwipes(true);
      } else {
        webApp.disableVerticalSwipes(false);
      }
    }
    return () => {
      const webApp = getTelegramWebApp();
      if (webApp) {
        webApp.disableVerticalSwipes(false);
      }
    };
  }, [uiState.showWardrobe, uiState.showAvatar]);

  // Обработчики UI
  const handlePressStart = () => {
    if (!uiState.showOverlay) {
      pressTimer.current = window.setTimeout(() => {
        // Вибрация при открытии меню (только на мобильных)
        const webApp = getTelegramWebApp();
        if (webApp && webApp.HapticFeedback) {
          webApp.HapticFeedback.impactOccurred('medium'); // Средняя вибрация
        }
        
        setUIState((prev) => ({ ...prev, showOverlay: true }));
      }, 850); // Изменено с 2000 на 3000 (3 секунды)
    }
  };

  const handlePressEnd = () => {
    if (pressTimer.current) {
      window.clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
  };

  const toggleUI = (key: keyof UIState, value?: boolean) => {
    setUIState((prev) => ({
      ...prev,
      [key]: value !== undefined ? value : !prev[key],
    }));
  };

  const handleOpenWardrobe = () => {
    const webApp = getTelegramWebApp();
    if (webApp) {
      webApp.showPopup({
        title: t('unavailable'),
        message: t('unavailableMessage'),
        buttons: [{ type: 'ok' }],
      });
    } else {
      alert(t('unavailableMessage'));
    }
    toggleUI('showOverlay', false);
  };

  const handleOpenBackground = () => {
    const webApp = getTelegramWebApp();
    if (webApp) {
      webApp.showPopup({
        title: t('unavailable'),
        message: t('unavailableMessage'),
        buttons: [{ type: 'ok' }],
      });
    } else {
      alert(t('unavailableMessage'));
    }
    toggleUI('showOverlay', false);
  };

  // Обработка клавиши E
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        uiState.showWardrobe ||
        uiState.showAvatar ||
        uiState.showInventory ||
        uiState.showSettings ||
        uiState.showLighting
      ) {
        return;
      }

      if (event.key.toLowerCase() === 'e') {
        toggleUI('showOverlay');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [uiState]);

  // Инициализация
  useEffect(() => {
    checkRewardAvailability();
  }, []);

  useEffect(() => {
    setUserCurrency({
      coins: user?.coins || 0,
      donateCoins: user?.donate_coins || 0,
      isLoading: false,
    });
  }, [user?.coins, user?.donate_coins]);

  return {
    uiState,
    rewardState,
    userCurrency,
    displayName,
    displayAvatar,
    userLevel,
    handleClaim,
    handlePressStart,
    handlePressEnd,
    handleOpenWardrobe,
    handleOpenBackground,
    handleCloseModalWindow,
    toggleUI,
    setUserCurrency,
    navigate,
    t,
  };
};
