import React from 'react';
import { ShopItem } from '../model/types';
import { PriceTag } from './PriceTag';

interface ShopItemCardProps {
  item: ShopItem;
  canPurchase?: boolean;
  onPurchase?: () => void;
  className?: string;
}

export const ShopItemCard: React.FC<ShopItemCardProps> = ({
  item,
  canPurchase = true,
  onPurchase,
  className = '',
}) => {
  const discountPercent = item.discount ? Math.round(item.discount * 100) : 0;

  return (
    <div className={`bg-bg-surface rounded-lg shadow-medium overflow-hidden ${className}`}>
      <div className="relative">
        <img src={item.image} alt={item.name} className="w-full h-48 object-cover" />

        {/* Badges */}
        <div className="absolute top-sm left-sm flex flex-col gap-xs">
          {item.isNew && (
            <span className="bg-brand-info text-text-inverse text-xs px-sm py-xs rounded-md">NEW</span>
          )}
          {item.isLimited && (
            <span className="bg-brand-error text-text-inverse text-xs px-sm py-xs rounded-md">LIMITED</span>
          )}
          {discountPercent > 0 && (
            <span className="bg-brand-success text-text-inverse text-xs px-sm py-xs rounded-md">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Stock */}
        {item.stock !== undefined && (
          <div className="absolute top-sm right-sm bg-neutral-900 bg-opacity-60 text-text-inverse text-xs px-sm py-xs rounded-md">
            Осталось: {item.stock}
          </div>
        )}
      </div>

      <div className="p-md">
        <h3 className="font-bold text-lg mb-xs">{item.name}</h3>
        <p className="text-sm text-neutral-600 mb-[12px]">{item.description}</p>

        <div className="flex justify-between items-end">
          <PriceTag
            price={item.price}
            originalPrice={item.originalPrice}
            currency={item.currency}
          />

          <button
            onClick={onPurchase}
            disabled={!canPurchase}
            className={`px-md py-sm rounded-md font-semibold text-sm transition-colors
              ${
                canPurchase
                  ? 'bg-brand-info hover:bg-brand-info-dark text-text-inverse'
                  : 'bg-neutral-300 text-neutral-500 cursor-not-allowed'
              }`}
          >
            {canPurchase ? 'Купить' : 'Недоступно'}
          </button>
        </div>

        {/* Expiration */}
        {item.expiresAt && (
          <div className="mt-sm text-xs text-brand-error">
            Предложение действует до: {new Date(item.expiresAt).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
};
