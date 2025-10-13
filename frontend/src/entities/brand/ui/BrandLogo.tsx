import React from 'react';
import { Brand } from '../model/types';
import { brandModel } from '../model/brand';

interface BrandLogoProps {
  brand: Brand;
  size?: 'small' | 'medium' | 'large';
  showName?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ 
  brand, 
  size = 'medium', 
  showName = false,
  className = '' 
}) => {
  const logoUrl = brandModel.getLogoUrl(brand);
  const displayName = brandModel.getDisplayName(brand);

  const sizeClasses = {
    small: 'w-8 h-8',
    medium: 'w-12 h-12',
    large: 'w-20 h-20'
  };

  const textSizeClasses = {
    small: 'text-sm',
    medium: 'text-base',
    large: 'text-xl'
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img 
        src={logoUrl} 
        alt={displayName}
        className={`${sizeClasses[size]} rounded-lg object-cover shadow-sm`}
        onError={(e) => {
          const target = e.target as HTMLImageElement;
          target.src = '/default-brand-logo.png';
        }}
      />
      {showName && (
        <span className={`font-medium text-gray-800 ${textSizeClasses[size]}`}>
          {displayName}
        </span>
      )}
    </div>
  );
};