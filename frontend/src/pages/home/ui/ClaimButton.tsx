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
  return (
    <div className="absolute top-1/2 right-xs transform -translate-y-1/2 z-10 mt-custom mr-custom">
      <div
        className={`flex flex-col items-center cursor-pointer pb-[128px] ${!canClaim ? 'opacity-70' : ''}`}
        onClick={onClick}
      >
        <div
          className={`w-[56px] h-[56px] bg-white rounded-full flex flex-col justify-center items-center ml-[48px] shadow-medium border-2 ${canClaim ? 'border-neutral-900' : 'border-neutral-500'}`}
        >
          <img
            src="/icons/free.svg"
            alt={t('claim')}
            className={`w-[40px] h-[40px] ${isLoading ? 'animate-pulse' : ''}`}
          />
        </div>
        <span className="mt-xs ml-[48px] text-neutral-600 text-base font-gill-bold px-sm font-bold rounded-full">
          {canClaim ? t('claim') : rewardTimer}
        </span>
      </div>
    </div>
  );
};
