/**
 * BrandCard Component
 *
 * Display brand information in a card format
 */

import React from 'react';
import type { Brand } from '../model/types';

interface BrandCardProps {
  brand: Brand;
  onClick?: () => void;
  disabled?: boolean;
}

export const BrandCard: React.FC<BrandCardProps> = ({ brand, onClick, disabled = false }) => {
  const logoUrl = brand.logo
    ? // S3 URL (starts with https://)
      brand.logo.startsWith('https://') || brand.logo.startsWith('http://')
      ? brand.logo
      : // Local file (legacy support)
        brand.logo.startsWith('/uploads/') || brand.logo.startsWith('uploads/')
        ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}/${brand.logo.replace(/^\/+/, '')}`
        : // Other (direct path)
          brand.logo
    : null;

  return (
    <div
      onClick={!disabled ? onClick : undefined}
      className={`bg-bg-surface p-3 pl-[50px] sm:pl-[60px] pr-3 rounded-[2rem] w-full relative mb-4 cursor-pointer transition-all duration-200 hover:-translate-y-[2px] hover:shadow-md flex items-center gap-2 min-h-[88px] ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      {/* Аватар */}
      <div className="w-[72px] h-[72px] sm:w-[80px] sm:h-[80px] rounded-full bg-bg-muted absolute -left-[16px] sm:-left-[20px] overflow-hidden flex items-center justify-center border-2 border-border-default flex-shrink-0">
        {logoUrl ? (
          <img src={logoUrl} alt={brand.name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-[32px] sm:text-[36px] font-bold text-text-hint">{brand.name.charAt(0)}</div>
        )}
      </div>

      {/* Информация о бренде */}
      <div className="flex flex-col justify-center flex-1 min-w-0 pr-2">
        <div className="text-[18px] sm:text-[20px] font-gill-bold text-text-secondary truncate">{brand.name}</div>
        <div className="text-[13px] sm:text-[14px] text-text-muted mt-1 line-clamp-2">{brand.description}</div>
      </div>

      {/* Участники */}
      <div className="text-right flex-shrink-0">
        <div className="text-text-subtle font-gill-semibold text-[12px] sm:text-[14px] whitespace-nowrap">Участники:</div>
        <div className="text-text-secondary font-gill-bold text-[16px] sm:text-[18px]">
          {brand.membersCount || 0}/{brand.maxMembers || 10}
        </div>
      </div>
    </div>
  );
};
