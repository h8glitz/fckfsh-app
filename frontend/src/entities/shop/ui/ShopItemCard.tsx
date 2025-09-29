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
    <div className={`bg-white rounded-lg shadow-md overflow-hidden ${className}`}>
      <div className="relative">
        <img 
          src={item.image} 
          alt={item.name} 
          className="w-full h-48 object-cover"
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {item.isNew && (
            <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
              NEW
            </span>
          )}
          {item.isLimited && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded">
              LIMITED
            </span>
          )}
          {discountPercent > 0 && (
            <span className="bg-green-500 text-white text-xs px-2 py-1 rounded">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Stock */}
        {item.stock !== undefined && (
          <div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
            Осталось: {item.stock}
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-lg mb-1">{item.name}</h3>
        <p className="text-sm text-gray-600 mb-3">{item.description}</p>
        
        <div className="flex justify-between items-end">
          <PriceTag 
            price={item.price} 
            originalPrice={item.originalPrice}
            currency={item.currency}
          />
          
          <button
            onClick={onPurchase}
            disabled={!canPurchase}
            className={`px-4 py-2 rounded font-semibold text-sm transition-colors
              ${canPurchase 
                ? 'bg-blue-500 hover:bg-blue-600 text-white' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
          >
            {canPurchase ? 'Купить' : 'Недоступно'}
          </button>
        </div>

        {/* Expiration */}
        {item.expiresAt && (
          <div className="mt-2 text-xs text-red-500">
            Предложение действует до: {new Date(item.expiresAt).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
};