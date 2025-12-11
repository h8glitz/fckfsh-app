import React, { useState } from 'react';
import type { Brand } from '../model/types';

interface BrandListCardProps {
  brand: Brand;
  isSubscribed?: boolean;
  isMyBrand?: boolean;
  onSubscribe?: (brandId: number) => void;
  onUnsubscribe?: (brandId: number) => void;
  onClick?: () => void;
}

export const BrandListCard: React.FC<BrandListCardProps> = ({ 
  brand, 
  isSubscribed = false,
  isMyBrand = false,
  onSubscribe,
  onUnsubscribe,
  onClick 
}) => {
  const [loading, setLoading] = useState(false);

  const handleButtonClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    
    try {
      if (isSubscribed && onUnsubscribe) {
        await onUnsubscribe(brand.id);
      } else if (!isSubscribed && onSubscribe) {
        await onSubscribe(brand.id);
      }
    } finally {
      setLoading(false);
    }
  };

  const logoUrl = brand.logo
    ? brand.logo.startsWith('https://') || brand.logo.startsWith('http://')
      ? brand.logo
      : brand.logo.startsWith('/uploads/') || brand.logo.startsWith('uploads/')
        ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}/${brand.logo.replace(/^\/+/, '')}`
        : brand.logo
    : null;

  return (
    <div 
      className="relative mb-md cursor-pointer h-[70px]"
      onClick={onClick}
    >
      {/* Основной блок сзади - центрирован по вертикали */}
      <div className="absolute left-0 top-1/2 -translate-y-1/2 right-0 bg-white dark:bg-[#000000] rounded-[35px] py-sm px-md hover:shadow-md transition-shadow h-[61px] flex items-center pl-[80px] pr-md">
        <div className="flex items-center justify-between w-full gap-[5px]">
          <div className="flex-1 min-w-0">
            <h3 className="font-gill-bold text-[16px] text-black dark:text-white truncate">
              {brand.name}
            </h3>
            <p className="text-[13px] text-black dark:text-[#DDDDDD]">
              <span className="font-bold">{(brand.subscribersCount ?? brand.membersCount ?? 0).toLocaleString('ru-RU')}</span>
              <span className="font-gill-light"> подписчиков</span>
            </p>
          </div>

          {/* Кнопка подписки - только если не мой бренд */}
          {!isMyBrand && (
            <button
              onClick={handleButtonClick}
              disabled={loading}
              className={`px-2 rounded-full text-xs font-gill-bold whitespace-nowrap transition-opacity flex items-center justify-center ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'} ${isSubscribed ? 'bg-[#ADADAD] text-white' : 'bg-[#4E4E4E] text-white dark:bg-[var(--color-brand-subscribe-button-bg)] dark:text-[var(--color-brand-subscribe-button-text)]'}`}
              style={{
                height: '29px'
              }}
            >
              {loading ? '...' : isSubscribed ? 'Вы подписаны' : 'Подписаться'}
            </button>
          )}
        </div>
      </div>

      {/* Аватар поверх блока слева - с черной обводкой */}
      <div className="absolute left-0 top-0 w-[70px] h-[70px] rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden flex items-center justify-center border-2 border-black dark:border-[var(--color-brand-avatar-border)] z-10">
        {logoUrl ? (
          <img src={logoUrl} alt={brand.name} className="w-full h-full object-cover" />
        ) : (
          <div className="text-2xl font-bold text-neutral-400">
            {brand.name.charAt(0)}
          </div>
        )}
      </div>
    </div>
  );
};

