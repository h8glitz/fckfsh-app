import React from 'react';

interface HomeHeaderProps {
  displayAvatar: string;
  displayName: string;
  userLevel: number;
  userCurrency: {
    coins: number;
    donateCoins: number;
    isLoading: boolean;
  };
  isLoadingBalance: boolean;
  onBalanceClick: () => void;
  onSettingsClick: () => void;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  displayAvatar,
  displayName,
  userLevel,
  userCurrency,
  isLoadingBalance,
  onBalanceClick,
  onSettingsClick,
}) => {
  return (
    <header className="top-bar w-full fixed top-0 left-0 flex justify-between items-center px-[20px] pt-[70px] pb-md box-border z-10">
      {/* Header */}
      <div className="left-section flex items-center">
        <div className="avatar-wrapper relative grid transform translate-y-[20px] items-center justify-center">
          <img
            src={displayAvatar}
            alt="User Avatar"
            className="avatar w-20 h-20 rounded-full border-2 border-home-avatar-border shadow-large"
          />
          <span className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-home-username-pill-bg text-home-username-pill-text text-base px-sm py-[2px] rounded-xl shadow-small">
            @{displayName}
          </span>
          <div className="level-circle w-[28px] h-[28px] bg-home-level-circle-bg rounded-full flex items-center justify-center text-home-level-text font-bold z-2 ml-auto text-xs -mt-[20px]">
            {userLevel}
          </div>
        </div>
      </div>
      <div className="right-section flex items-center gap-sm">
        {/* Индикатор обновления баланса */}
        {isLoadingBalance ? (
          <div className="absolute -top-md right-0 text-xs text-neutral-500 animate-pulse">
            Обновление...
          </div>
        ) : null}

        {/* Баланс обычных монет (глэмы) */}
        <div
          className="money-pill flex items-center gap-xs bg-home-currency-block-bg text-text-inverse rounded-full px-[12px] py-0 h-[32px] font-bold text-sm relative cursor-pointer"
          onClick={onBalanceClick}
        >
          <img className="money-icon w-[28px] h-[20px]" src="/icons/glam.svg" alt="Money" />
          <span className="text-xl font-bold text-home-currency-numbers">{userCurrency.coins}</span>
        </div>

        {/* Баланс донат-монет (сапфиры) */}
        <div
          className="money-pill flex items-center gap-xs bg-home-currency-block-bg text-text-inverse rounded-full px-[12px] py-0 h-[32px] font-bold text-sm relative cursor-pointer"
          onClick={onBalanceClick}
        >
          <img className="money-icon w-[32px] h-[20px]" src="/icons/saphire.svg" alt="Saphire" />
          <span className="text-xl font-bold text-home-currency-numbers">{userCurrency.donateCoins}</span>
        </div>

        <div
          onClick={onSettingsClick}
          className="settings-icon w-[48px] h-[48px] bg-home-settings-block-bg rounded-full flex justify-center items-center translate-y-xs cursor-pointer shadow-medium"
        >
          <img src="/icons/settings.svg" alt="Settings" className="w-[70%] h-[100%]" style={{ filter: 'brightness(0) invert(33%) sepia(0%) saturate(0%)' }} />
        </div>
      </div>
    </header>
  );
};
