import React from 'react';
import { Currency } from '../model/types';

interface CurrencyIconProps {
  currency: Currency;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const currencyConfig: Record<Currency, { icon: string; color: string }> = {
  coins: { icon: '🪙', color: 'text-yellow-500' },
  sapphires: { icon: '💎', color: 'text-blue-500' },
  stars: { icon: '⭐', color: 'text-purple-500' },
};

const sizeMap = {
  small: 'text-sm',
  medium: 'text-base',
  large: 'text-xl',
};

export const CurrencyIcon: React.FC<CurrencyIconProps> = ({
  currency,
  size = 'medium',
  className = '',
}) => {
  const config = currencyConfig[currency];
  
  return (
    <span className={`${sizeMap[size]} ${config.color} ${className}`}>
      {config.icon}
    </span>
  );
};