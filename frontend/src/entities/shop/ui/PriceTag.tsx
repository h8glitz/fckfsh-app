import React from 'react';
import { Currency } from '../model/types';
import { CurrencyIcon } from './CurrencyIcon';

interface PriceTagProps {
  price: number;
  originalPrice?: number;
  currency: Currency;
  className?: string;
}

export const PriceTag: React.FC<PriceTagProps> = ({
  price,
  originalPrice,
  currency,
  className = '',
}) => {
  const hasDiscount = originalPrice && originalPrice > price;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {hasDiscount && (
        <span className="text-sm text-gray-400 line-through">
          {originalPrice}
        </span>
      )}
      
      <div className="flex items-center gap-1">
        <span className={`font-bold ${hasDiscount ? 'text-red-500' : 'text-gray-800'}`}>
          {price}
        </span>
        <CurrencyIcon currency={currency} size="small" />
      </div>
    </div>
  );
};