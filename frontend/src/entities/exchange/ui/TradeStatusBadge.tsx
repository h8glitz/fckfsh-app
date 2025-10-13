import React from 'react';
import { TradeStatus } from '../model/types';

interface TradeStatusBadgeProps {
  status: TradeStatus;
  className?: string;
}

const statusConfig: Record<TradeStatus, { label: string; bgColor: string; textColor: string }> = {
  pending: { label: 'Ожидает', bgColor: 'bg-yellow-100', textColor: 'text-yellow-800' },
  accepted: { label: 'Принято', bgColor: 'bg-green-100', textColor: 'text-green-800' },
  rejected: { label: 'Отклонено', bgColor: 'bg-red-100', textColor: 'text-red-800' },
  cancelled: { label: 'Отменено', bgColor: 'bg-gray-100', textColor: 'text-gray-800' },
  expired: { label: 'Истекло', bgColor: 'bg-orange-100', textColor: 'text-orange-800' },
};

export const TradeStatusBadge: React.FC<TradeStatusBadgeProps> = ({
  status,
  className = '',
}) => {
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