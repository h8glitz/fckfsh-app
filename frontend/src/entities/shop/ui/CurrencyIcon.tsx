import React from 'react';
import { Currency } from '../model/types';

interface CurrencyIconProps {
  currency: Currency;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const currencyConfig: Record<Currency, { icon: string; color: string }> = {
  coins: { icon: '🪙', color: 'text-semantic-warning' },
  sapphires: { icon: '💎', color: 'text-action-primary' },
  stars: { icon: '⭐', color: 'text-purple' },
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

  return <span className={`${sizeMap[size]} ${config.color} ${className}`}>{config.icon}</span>;
};
