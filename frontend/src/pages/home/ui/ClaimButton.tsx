import React from 'react';

interface ClaimButtonProps {
  canClaim: boolean;
  rewardTimer: string;
  isLoading: boolean;
  onClick: () => void;
  t: (key: string) => string;
}

export const ClaimButton: React.FC<ClaimButtonProps> = ({
  canClaim,
  rewardTimer,
  isLoading,
  onClick,
  t,
}) => {
  const handleClick = () => {
    // Лёгкая вибрация при нажатии (как в кликере)
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    }
    onClick();
  };

  return (
    <div className="absolute top-[40%] right-xs transform -translate-y-1/2 z-10 mt-custom mr-custom">
      <div
        className={`flex flex-col items-center cursor-pointer ${!canClaim ? 'opacity-70' : ''}`}
        onClick={handleClick}
      >
        <div
          className={`w-[56px] h-[56px] bg-home-case-circle-bg rounded-full flex flex-col justify-center items-center ml-[48px] shadow-medium border-2 border-home-take-button-border`}
        >
          <img
            src="/icons/free.svg"
            alt={t('claim')}
            className={`w-[40px] h-[40px] ${isLoading ? 'animate-pulse' : ''}`}
          />
        </div>
        <span className="mt-xs ml-[48px] text-home-take-button-text text-base font-gill-bold px-sm font-bold rounded-full">
          {canClaim ? t('claim') : rewardTimer}
        </span>
      </div>
    </div>
  );
};
