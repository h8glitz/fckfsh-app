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
    <div className="absolute top-1/2 right-1 transform -translate-y-1/2 z-10 mt-custom mr-custom">
      <div
        className={`flex flex-col items-center cursor-pointer pb-32 ${!canClaim ? 'opacity-70' : ''}`}
        onClick={onClick}
      >
        <div
          className={`w-14 h-14 bg-white rounded-full flex flex-col justify-center items-center ml-12 shadow-md border-2 ${canClaim ? 'border-[#111]' : 'border-[#666]'}`}
        >
          <img
            src="/icons/free.svg"
            alt={t('claim')}
            className={`w-10 h-10 ${isLoading ? 'animate-pulse' : ''}`}
          />
        </div>
        <span className="mt-1 ml-12 text-[#515151] text-[16px] font-gill-bold px-2 font-bold rounded-full">
          {canClaim ? t('claim') : rewardTimer}
        </span>
      </div>
    </div>
  );
};
