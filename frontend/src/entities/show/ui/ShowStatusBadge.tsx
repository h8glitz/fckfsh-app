import React from 'react';
import { ShowStatus } from '../model/types';

interface ShowStatusBadgeProps {
  status: ShowStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const ShowStatusBadge: React.FC<ShowStatusBadgeProps> = ({ 
  status, 
  size = 'md',
  className = '' 
}) => {
  const statusConfig = {
    [ShowStatus.UPCOMING]: {
      label: 'Скоро',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-800',
      dotColor: 'bg-blue-400',
    },
    [ShowStatus.ACTIVE]: {
      label: 'Активен',
      bgColor: 'bg-green-100',
      textColor: 'text-green-800',
      dotColor: 'bg-green-400',
    },
    [ShowStatus.ENDED]: {
      label: 'Завершен',
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-800',
      dotColor: 'bg-gray-400',
    },
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  const config = statusConfig[status];

  return (
    <span 
      className={`
        inline-flex items-center font-medium rounded-full
        ${config.bgColor} ${config.textColor}
        ${sizeStyles[size]}
        ${className}
      `}
    >
      {status === ShowStatus.ACTIVE && (
        <span className={`${dotSizes[size]} ${config.dotColor} rounded-full mr-1.5 animate-pulse`} />
      )}
      {config.label}
    </span>
  );
};