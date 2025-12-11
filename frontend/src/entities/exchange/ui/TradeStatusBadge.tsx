import React from 'react';
import { TradeStatus } from '../model/types';

interface TradeStatusBadgeProps {
  status: TradeStatus;
  className?: string;
}

const statusConfig: Record<TradeStatus, { label: string; bgColor: string; textColor: string }> = {
  pending: { label: 'Ожидает', bgColor: 'bg-status-pending', textColor: 'text-yellow-dark' },
  accepted: { label: 'Принято', bgColor: 'bg-status-success', textColor: 'text-status-success-text' },
  rejected: { label: 'Отклонено', bgColor: 'bg-admin-error-bg', textColor: 'text-admin-error-warning-text' },
  cancelled: { label: 'Отменено', bgColor: 'bg-bg-hover', textColor: 'text-text-primary' },
  expired: { label: 'Истекло', bgColor: 'bg-orange-100', textColor: 'text-orange-dark' },
};

export const TradeStatusBadge: React.FC<TradeStatusBadgeProps> = ({ status, className = '' }) => {
  const config = statusConfig[status];

  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
        ${config.bgColor} ${config.textColor} ${className}
      `}
    >
      {config.label}
    </span>
  );
};
