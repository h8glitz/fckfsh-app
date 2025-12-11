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
  className = '',
}) => {
  const statusConfig = {
    [ShowStatus.UPCOMING]: {
      label: 'Скоро',
      bgColor: 'bg-status-info',
      textColor: 'text-admin-info-text',
      dotColor: 'bg-highlight-blue',
    },
    [ShowStatus.ACTIVE]: {
      label: 'Активен',
      bgColor: 'bg-status-success',
      textColor: 'text-status-success-text',
      dotColor: 'bg-status-online',
    },
    [ShowStatus.ENDED]: {
      label: 'Завершен',
      bgColor: 'bg-bg-hover',
      textColor: 'text-text-primary',
      dotColor: 'bg-bg-muted',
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
        <span
          className={`${dotSizes[size]} ${config.dotColor} rounded-full mr-1.5 animate-pulse`}
        />
      )}
      {config.label}
    </span>
  );
};
