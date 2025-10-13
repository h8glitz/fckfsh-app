import React from 'react';
import { useAuth } from '@/features/auth';
// @ts-ignore - temporary until i18n migration
import { useTranslation } from '@/utils/i18n';
import { BanScreenProps } from './types';

export const BanScreen: React.FC<BanScreenProps> = () => {
  const { user } = useAuth();
  const { t } = useTranslation();

  const banReason = user?.banReason || t('defaultBanReason');
  const banExpiresAt = user?.banExpiresAt ? new Date(user.banExpiresAt) : null;

  const formatBanExpiration = (date: Date | null) => {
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
    <div className="flex flex-col items-center justify-center h-screen w-full bg-[#121212] text-white fixed top-0 left-0 z-[9999]">
      <div className="mb-6">
        <img 
          src="/icons/LoadingLogo.svg" 
          alt="FCK FSH" 
          className="w-[250px] animate-pulse" 
        />
      </div>
      <h1 className="text-3xl mb-4 font-gill-bold">{t('bannedTitle')}</h1>
      <p className="text-xl mb-2 font-gill-light">{t('banReason')}: {banReason}</p>
      <p className="text-xl mb-4 font-gill-light">{t('banExpires')}: {formatBanExpiration(banExpiresAt)}</p>
    </div>
  );
};