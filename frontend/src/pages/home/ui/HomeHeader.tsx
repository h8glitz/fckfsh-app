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
  onSettingsClick
}) => {
  return (
    <header className="top-bar w-full fixed top-0 left-0 flex justify-between items-center p-[70px_20px] box-border z-10">
      {/* Header */}
      <div className="left-section flex items-center">
        <div className="avatar-wrapper relative grid transform translate-y-5 items-center justify-center">
          <img
            src={displayAvatar}
            alt="User Avatar"
            className="avatar w-20 h-20 rounded-full border-2 border-[#111] shadow-lg"
          />
          <span className="username-pill absolute -bottom-[30px] left-1/2 transform -translate-x-1/2 bg-[#797979] text-black text-base px-2 py-0.5 rounded-xl shadow-sm">
            @{displayName}
          </span>
          <div className="level-circle w-7 h-7 bg-black rounded-full flex items-center justify-center text-white font-bold z-2 ml-auto text-xs -mt-5">
            {userLevel}
          </div>
        </div>
      </div>
      <div className="right-section flex items-center gap-2.5">
        {/* Индикатор обновления баланса */}
        {isLoadingBalance ? (
          <div className="absolute -top-4 right-0 text-xs text-gray-500 animate-pulse">
            Обновление...
          </div>
        ) : null}
        
        {/* Баланс донат-монет (сапфиры) */}
        <div
          className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative cursor-pointer"
          onClick={onBalanceClick}
        >
          <img className="money-icon w-8 h-5" src="/icons/saphire.svg" alt="Saphire" />
          <span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.donateCoins}</span>
        </div>
        
        {/* Баланс обычных монет (глэмы) */}
        <div
          className="money-pill flex items-center gap-1 bg-black text-white rounded-full px-3 py-0 h-8 font-bold text-sm relative cursor-pointer"
          onClick={onBalanceClick}
        >
          <img className="money-icon w-7 h-5" src="/icons/glam.svg" alt="Money" />
          <span className="text-xl font-bold text-[#d1d1d1]">{userCurrency.coins}</span>
        </div>
        
        <div
          onClick={onSettingsClick}
          className="settings-icon w-12 h-12 bg-black rounded-full flex justify-center items-center translate-y-1 cursor-pointer shadow-md"
        >
          <img src="/icons/settings.svg" alt="Settings" className="w-[70%] h-[100%]" />
        </div>
      </div>
    </header>
  );
};