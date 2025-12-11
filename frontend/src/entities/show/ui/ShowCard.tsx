import React from 'react';
import { Show, ShowStatus } from '../model/types';

interface ShowCardProps {
  show: Show;
  onClick?: (show: Show) => void;
  className?: string;
}

export const ShowCard: React.FC<ShowCardProps> = ({ show, onClick, className = '' }) => {
  const getStatusBadge = (status: ShowStatus) => {
    const statusStyles = {
      [ShowStatus.UPCOMING]: 'bg-status-info text-admin-info-text',
      [ShowStatus.ACTIVE]: 'bg-status-success text-status-success-text',
      [ShowStatus.ENDED]: 'bg-bg-hover text-text-primary',
    };

    const statusLabels = {
      [ShowStatus.UPCOMING]: 'Скоро',
      [ShowStatus.ACTIVE]: 'Активен',
      [ShowStatus.ENDED]: 'Завершен',
    };

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusStyles[status]}`}>
        {statusLabels[status]}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };

  return (
    <div
      className={`bg-bg-surface rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer p-4 ${className}`}
      onClick={() => onClick?.(show)}
    >
      {/* Заголовок с логотипом бренда */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          {show.brandLogo && (
            <img
              src={show.brandLogo}
              alt={show.brandName}
              className="w-10 h-10 rounded-full object-cover"
            />
          )}
          <div>
            <h3 className="text-lg font-semibold text-text-primary">{show.name}</h3>
            <p className="text-sm text-text-hint">{show.brandName}</p>
          </div>
        </div>
        {getStatusBadge(show.status)}
      </div>

      {/* Описание */}
      {show.description && (
        <p className="text-sm text-text-subtle mb-3 line-clamp-2">{show.description}</p>
      )}

      {/* Информация о показе */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-text-hint">Период:</span>
          <span className="font-medium">
            {formatDate(show.startDate)} - {formatDate(show.endDate)}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-text-hint">Этапов:</span>
          <span className="font-medium">{show.totalStages}</span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-text-hint">Награда:</span>
          <span className="font-medium text-semantic-success">{show.reward} монет</span>
        </div>

        {show.participantsCount !== undefined && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-hint">Участников:</span>
            <span className="font-medium">{show.participantsCount}</span>
          </div>
        )}
      </div>

      {/* Прогресс для активных показов */}
      {show.status === ShowStatus.ACTIVE && show.currentStage && (
        <div className="mt-3 pt-3 border-t border-border-subtle">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-text-hint">Текущий этап:</span>
            <span className="font-medium">
              {show.currentStage} из {show.totalStages}
            </span>
          </div>
          <div className="w-full bg-bg-hover rounded-full h-2">
            <div
              className="bg-action-active h-2 rounded-full transition-all duration-300"
              style={{ width: `${(show.currentStage / show.totalStages) * 100}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
