import React, { useRef } from 'react';
import { useAuth } from '@/features/auth';
import type { ExtendedUser } from '../model/extendedTypes';
import { useSettings } from '@/features/app-settings';
import { useDataCache } from '@/features/data-cache';
import { useHomeScene } from '../model/useHomeScene';
import { useHomeUI } from '../model/useHomeUI';
import { isAdminOrModerator } from '../model/extendedTypes';
import { IconWithLabel } from './IconWithLabel';
import { HomeHeader } from './HomeHeader';
import { HomeCanvas } from './HomeCanvas';
import { ClaimButton } from './ClaimButton';
import { AdminButton } from './AdminButton';

// Импорт виджетов и фич
import { Footer } from '@/widgets/Footer';
import { SettingsMenu } from '@/widgets/settings';
import { Modal, WelcomeModal } from '@/widgets/modals';
import { Inventory } from '@/features/inventory';
import { Wardrobe } from '@/features/wardrobe';
import { AvatarEditor } from './AvatarEditor';
import { BanScreen } from '@/shared/ui/ban-screen';
import { LightingControl } from './LightingControl';

export const HomePage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useSettings();
  const { user: authUser } = useAuth();
  const user = authUser as ExtendedUser | null;
  const { getUserBalance, getCachedData, isLoading } = useDataCache();

  // Используем хуки для управления сценой и UI
  const {
    sceneRefs,
    avatarState,
    equippedMeshes,
    lightSettings,
    updateLightSettings,
    handleEquipItem,
  } = useHomeScene(canvasRef);

  const {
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
  } = useHomeUI();

  // Обработчики для меню
  const handleOpenInventory = () => {
    toggleUI('showInventory', true);
    toggleUI('showOverlay', false);
  };

  const handleOpenAvatar = () => {
    toggleUI('showAvatar', true);
    toggleUI('showOverlay', false);
  };

  const handleOpenLighting = () => {
    toggleUI('showLighting', true);
    toggleUI('showOverlay', false);
  };

  // Управление кнопкой "назад" для overlay меню
  React.useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    if (uiState.showOverlay) {
      // Когда overlay открыт, кнопка "назад" должна его закрывать
      const handleBackButton = () => {
        toggleUI('showOverlay', false);
      };

      tg.BackButton.show();
      tg.BackButton.onClick(handleBackButton);

      return () => {
        tg.BackButton.offClick(handleBackButton);
        // Скрываем кнопку, если не открыты другие окна
        if (!uiState.showInventory && !uiState.showWardrobe && !uiState.showAvatar && !uiState.showSettings) {
          tg.BackButton.hide();
        }
      };
    } else {
      // Когда overlay закрыт и нет других окон, скрываем кнопку
      if (!uiState.showInventory && !uiState.showWardrobe && !uiState.showAvatar && !uiState.showSettings) {
        tg.BackButton.hide();
      }
    }
  }, [uiState.showOverlay, uiState.showInventory, uiState.showWardrobe, uiState.showAvatar, uiState.showSettings, toggleUI]);

  // Функция для загрузки баланса
  const fetchUserBalance = async () => {
    if (!user?.id) return;

    try {
      setUserCurrency((prev) => ({ ...prev, isLoading: true }));

      const cachedBalance = getCachedData('userBalance');
      if (cachedBalance) {
        setUserCurrency({
          coins: cachedBalance.coins || 0,
          donateCoins: cachedBalance.donate_coins || 0,
          isLoading: false,
        });
      }

      const balance = await getUserBalance(true);
      if (balance) {
        setUserCurrency({
          coins: balance.coins || 0,
          donateCoins: balance.donate_coins || 0,
          isLoading: false,
        });
      }
    } catch (err) {
      console.error('Ошибка при загрузке баланса:', err);
      setUserCurrency((prev) => ({ ...prev, isLoading: false }));
    }
  };

  // Проверка на бан
  if (user?.isBanned) {
    return <BanScreen />;
  }

  const showAdminButton =
    !(
      uiState.showWardrobe ||
      uiState.showAvatar ||
      uiState.showInventory ||
      uiState.showSettings ||
      uiState.showOverlay
    ) &&
    user &&
    isAdminOrModerator(user);

  const showClaimButton = !(
    uiState.showWardrobe ||
    uiState.showAvatar ||
    uiState.showInventory ||
    uiState.showSettings ||
    uiState.showOverlay
  );

  return (
    <div
      id="screen-main"
      className={`flex flex-col relative overflow-hidden min-h-screen ${
        theme === 'dark' ? 'bg-neutral-900' : 'bg-neutral-200'
      }`}
      onMouseDown={!(uiState.showWardrobe || uiState.showAvatar) ? handlePressStart : undefined}
      onMouseUp={!(uiState.showWardrobe || uiState.showAvatar) ? handlePressEnd : undefined}
      onTouchStart={!(uiState.showWardrobe || uiState.showAvatar) ? handlePressStart : undefined}
      onTouchEnd={!(uiState.showWardrobe || uiState.showAvatar) ? handlePressEnd : undefined}
    >
      {/* Canvas с 3D моделью */}
      <HomeCanvas ref={canvasRef} />

      {/* Кнопка админа */}
      {showAdminButton && (
        <AdminButton role={user?.role || 'user'} onClick={() => navigate('/admin')} />
      )}

      {/* Кнопка "Забрать!" */}
      {showClaimButton && (
        <ClaimButton
          canClaim={rewardState.canClaim}
          rewardTimer={rewardState.rewardTimer}
          isLoading={rewardState.claimLoading}
          onClick={handleClaim}
          t={t}
        />
      )}

      {/* Интерфейс показывается только когда не открыты специальные окна */}
      {!(uiState.showWardrobe || uiState.showAvatar) && (
        <>
          {uiState.showInventory ? (
            <div className="absolute inset-0 z-50">
              <Inventory
                onClose={() => toggleUI('showInventory', false)}
                onEquip={handleEquipItem}
                title={t('inventory')}
              />
            </div>
          ) : (
            <>
              {!uiState.showOverlay && !uiState.showSettings && (
                <HomeHeader
                  displayAvatar={displayAvatar}
                  displayName={displayName}
                  userLevel={userLevel}
                  userCurrency={userCurrency}
                  isLoadingBalance={userCurrency.isLoading || isLoading('userBalance')}
                  onBalanceClick={fetchUserBalance}
                  onSettingsClick={() => toggleUI('showSettings', true)}
                />
              )}

              {uiState.showOverlay && (
                <>
                  <div className="absolute top-1/2 left-md transform -translate-y-1/2 flex flex-col gap-lg z-20">
                    <IconWithLabel
                      label={t('wardrobe')}
                      icon="/icons/wardrobe.svg"
                      onClick={handleOpenWardrobe}
                    />
                    <IconWithLabel
                      label={t('inventory')}
                      icon="/icons/inventory.svg"
                      onClick={handleOpenInventory}
                    />
                    <IconWithLabel
                      label={t('background')}
                      icon="/icons/background.svg"
                      onClick={handleOpenBackground}
                    />
                  </div>
                  <div className="absolute top-1/2 right-md transform -translate-y-1/2 flex flex-col gap-lg z-20">
                    <IconWithLabel
                      label={t('avatar')}
                      icon="/icons/avatar.svg"
                      onClick={handleOpenAvatar}
                    />
                  </div>
                </>
              )}

              {uiState.showSettings && (
                <SettingsMenu onClose={() => toggleUI('showSettings', false)} />
              )}
            </>
          )}

          {/* Футер рендерится только когда не показан инвентарь */}
          {!uiState.showInventory && <Footer />}
        </>
      )}

      {/* Гардероб */}
      {uiState.showWardrobe && (
        <div className="absolute inset-0 z-50">
          <Wardrobe onClose={() => toggleUI('showWardrobe', false)} />
        </div>
      )}

      {/* Редактор аватара */}
      {uiState.showAvatar && (
        <div className="absolute inset-0 z-50">
          <AvatarEditor
            onClose={() => toggleUI('showAvatar', false)}
            lightingControl={
              <LightingControl
                hemisphericLight={sceneRefs.hemisphericLight}
                pointLight={sceneRefs.pointLight}
                updateLightSettings={updateLightSettings}
              />
            }
            t={t}
          />
        </div>
      )}

      {/* Модальное окно при первом посещении */}
      <WelcomeModal isOpen={uiState.showModalWindow} onClose={handleCloseModalWindow} />
    </div>
  );
};
