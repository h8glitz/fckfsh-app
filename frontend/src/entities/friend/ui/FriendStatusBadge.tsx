import React from 'react';
import { FriendOnlineStatus } from '../model/types';

interface FriendStatusBadgeProps {
  status: FriendOnlineStatus;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

export const FriendStatusBadge: React.FC<FriendStatusBadgeProps> = ({
  status,
  size = 'md',
  showLabel = false,
  animated = true,
  className = '',
}) => {
  const statusConfig = {
    [FriendOnlineStatus.ONLINE]: {
      label: 'В сети',
      bgColor: 'bg-status-online',
      borderColor: 'border-success',
      textColor: 'text-status-success-text',
      animate: true,
    },
    [FriendOnlineStatus.OFFLINE]: {
      label: 'Не в сети',
      bgColor: 'bg-bg-muted',
      borderColor: 'border-border-strong',
      textColor: 'text-text-primary',
      animate: false,
    },
    [FriendOnlineStatus.AWAY]: {
      label: 'Отошел',
      bgColor: 'bg-status-away',
      borderColor: 'border-warning',
      textColor: 'text-yellow-dark',
      animate: false,
    },
    [FriendOnlineStatus.BUSY]: {
      label: 'Занят',
      bgColor: 'bg-status-offline',
      borderColor: 'border-semantic-error',
      textColor: 'text-admin-error-warning-text',
      animate: false,
    },
  };

  const sizeStyles = {
    sm: {
      dot: 'w-2 h-2',
      label: 'text-xs px-1.5 py-0.5',
      spacing: 'space-x-1',
    },
    md: {
      dot: 'w-3 h-3',
      label: 'text-sm px-2 py-1',
      spacing: 'space-x-1.5',
    },
    lg: {
      dot: 'w-4 h-4',
      label: 'text-base px-3 py-1.5',
      spacing: 'space-x-2',
    },
  };

  const config = statusConfig[status];
  const styles = sizeStyles[size];
  const shouldAnimate = animated && config.animate;

  if (!showLabel) {
    return (
      <div className={`relative ${className}`}>
        <div
          className={`
            ${styles.dot} 
            ${config.bgColor} 
            rounded-full 
            border 
            ${config.borderColor}
            ${shouldAnimate ? 'animate-pulse' : ''}
          `}
        />
        {shouldAnimate && (
          <div
            className={`
              absolute inset-0 
              ${styles.dot} 
              ${config.bgColor} 
              rounded-full 
              animate-ping
            `}
          />
        )}
      </div>
    );
  }

  return (
    <div
      className={`
        inline-flex items-center 
        ${styles.spacing} 
        ${styles.label}
        rounded-full 
        bg-bg-surface 
        border 
        ${config.borderColor}
        ${className}
      `}
    >
      <div className="relative">
        <div
          className={`
            ${styles.dot} 
            ${config.bgColor} 
            rounded-full
            ${shouldAnimate ? 'animate-pulse' : ''}
          `}
        />
        {shouldAnimate && (
          <div
            className={`
              absolute inset-0 
              ${styles.dot} 
              ${config.bgColor} 
              rounded-full 
              animate-ping
            `}
          />
        )}
      </div>
      <span className={`font-medium ${config.textColor}`}>{config.label}</span>
    </div>
  );
};
