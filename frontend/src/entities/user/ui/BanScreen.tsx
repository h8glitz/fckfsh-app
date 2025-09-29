import React from 'react';
import { useAuth } from '@/features/auth';
import { userModel } from '../model/user';
// @ts-ignore - временно до миграции i18n в shared
import { useTranslation } from '../../../utils/i18n';

interface BanScreenProps {
  className?: string;
}

export const BanScreen: React.FC<BanScreenProps> = ({ className = '' }) => {
  const { user } = useAuth();
  const { t } = useTranslation();

  // Используем метод из userModel для получения информации о бане
  const banInfo = userModel.getBanInfo();

  if (!user?.isBanned || !banInfo) {
    return null;
  }

  const formatBanExpiration = (date: Date | null): string => {
    if (!date) return t('indefinite');
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    };
    return date.toLocaleString(navigator.language, options);
  };

  return (
    <div className={`
      flex flex-col items-center justify-center h-screen w-full 
      bg-[#121212] text-white fixed top-0 left-0 z-[9999]
      ${className}
    `}>
      <div className="mb-6">
        <img 
          src="/icons/LoadingLogo.svg" 
          alt="FCK FSH" 
          className="w-[250px] animate-pulse" 
        />
      </div>
      
      <h1 className="text-3xl mb-4 font-gill-bold">
        {t('bannedTitle')}
      </h1>
      
      <p className="text-xl mb-2 font-gill-light">
        {t('banReason')}: {banInfo.reason}
      </p>
      
      <p className="text-xl mb-4 font-gill-light">
        {t('banExpires')}: {formatBanExpiration(banInfo.expiresAt)}
      </p>
    </div>
  );
};

// Хук для проверки бана (можно использовать в других местах)
export const useBanStatus = () => {
  const { user } = useAuth();
  
  return {
    isBanned: userModel.isBanned(),
    banInfo: userModel.getBanInfo(),
    user,
  };
};