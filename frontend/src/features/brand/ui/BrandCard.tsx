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
      (brand.logo.startsWith('https://') || brand.logo.startsWith('http://'))
      ? brand.logo
      // Local file (legacy support)
      : (brand.logo.startsWith('/uploads/') || brand.logo.startsWith('uploads/'))
        ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}/${brand.logo.replace(/^\/+/, '')}`
        // Other (direct path)
        : brand.logo
    : null;

  return (
    <div
      onClick={!disabled ? onClick : undefined}
      className={`bg-white p-2 pl-[55px] pr-4 rounded-[2.3rem] w-[100%] max-w-[90%] relative mb-6 cursor-pointer transition-all duration-200 hover:-translate-y-[2px] hover:shadow-md flex items-center ${
        disabled ? 'opacity-50 cursor-not-allowed' : ''
      }`}
    >
      {/* Аватар */}
      <div className="w-[80px] h-[80px] rounded-full bg-[#ddd] absolute -left-[18px] overflow-hidden flex items-center justify-center border-2 border-[#333333]">
        {logoUrl ? (
          <img src={logoUrl} alt={brand.name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-[36px] font-bold text-[#555]">{brand.name.charAt(0)}</div>
        )}
      </div>

      {/* Информация о бренде */}
      <div className="ml-4 flex flex-col justify-center">
        <div className="text-[20px] font-gill-bold text-[#4a4a4a]">{brand.name}</div>
        <div className="text-[14px] text-[#666] mt-1">{brand.description}</div>
      </div>

      {/* Участники */}
      <div className="ml-auto text-right">
        <span className="text-[#5f5f5f] font-gill-semibold text-[14px]">Участники:</span>
        <br />
        <span className="text-[#494949] font-gill-bold text-[18px]">
          {brand.membersCount || 0}/{brand.maxMembers || 10}
        </span>
      </div>
    </div>
  );
};

