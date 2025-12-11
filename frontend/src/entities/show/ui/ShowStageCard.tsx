import React from 'react';
import { ShowStage } from '../model/types';

interface ShowStageCardProps {
  stage: ShowStage;
  stageNumber: number;
  isLocked?: boolean;
  onStart?: (stage: ShowStage) => void;
  className?: string;
}

export const ShowStageCard: React.FC<ShowStageCardProps> = ({
  stage,
  stageNumber,
  isLocked = false,
  onStart,
  className = '',
}) => {
  const getStageStatus = () => {
    if (stage.isCompleted) return 'completed';
    if (stage.isActive) return 'active';
    if (isLocked) return 'locked';
    return 'upcoming';
  };

  const status = getStageStatus();

  const statusStyles = {
    completed: 'bg-green-lightest border-green-light',
    active: 'bg-action-hover border-admin-info-border',
    locked: 'bg-bg-secondary border-border-subtle opacity-60',
    upcoming: 'bg-bg-surface border-border-subtle',
  };

  const iconStyles = {
    completed: 'text-semantic-success',
    active: 'text-action-primary',
    locked: 'text-text-muted',
    upcoming: 'text-text-hint',
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const renderStageIcon = () => {
    if (status === 'completed') {
      return (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
            clipRule="evenodd"
          />
        </svg>
      );
    }

    if (status === 'active') {
      return (
        <svg className="w-6 h-6 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
            clipRule="evenodd"
          />
        </svg>
      );
    }

    if (status === 'locked') {
      return (
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
            clipRule="evenodd"
          />
        </svg>
      );
    }

    return (
      <div className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-xs font-bold">
        {stageNumber}
      </div>
    );
  };

  return (
    <div className={`border rounded-lg p-4 transition-all ${statusStyles[status]} ${className}`}>
      {/* Заголовок с иконкой */}
      <div className="flex items-start space-x-3 mb-3">
        <div className={`flex-shrink-0 ${iconStyles[status]}`}>{renderStageIcon()}</div>
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-text-primary">{stage.name}</h4>
          <p className="text-sm text-text-hint mt-1">{stage.description}</p>
        </div>
      </div>

      {/* Даты */}
      <div className="text-sm text-text-subtle mb-3">
        <span>{formatDate(stage.startDate)}</span>
        <span className="mx-2">—</span>
        <span>{formatDate(stage.endDate)}</span>
      </div>

      {/* Задание */}
      <div className="bg-bg-surface bg-opacity-60 rounded p-3 mb-3">
        <h5 className="text-sm font-medium text-text-secondary mb-1">Задание:</h5>
        <p className="text-sm text-text-subtle">{stage.task}</p>
      </div>

      {/* Информация о награде и очках */}
      <div className="flex items-center justify-between text-sm mb-3">
        <div>
          <span className="text-text-hint">Награда:</span>
          <span className="ml-1 font-medium text-semantic-success">{stage.reward} монет</span>
        </div>
        <div>
          <span className="text-text-hint">Макс. очки:</span>
          <span className="ml-1 font-medium">{stage.maxScore}</span>
        </div>
      </div>

      {/* Результат пользователя */}
      {stage.userScore !== undefined && (
        <div className="pt-3 border-t border-border-subtle">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-text-hint">Ваш результат:</span>
            <span className="text-sm font-medium">
              {stage.userScore} / {stage.maxScore} очков
            </span>
          </div>
          <div className="w-full bg-bg-hover rounded-full h-2">
            <div
              className="bg-action-success-hover h-2 rounded-full transition-all duration-300"
              style={{ width: `${(stage.userScore / stage.maxScore) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Кнопка действия */}
      {status === 'active' && onStart && (
        <button
          onClick={() => onStart(stage)}
          className="w-full mt-3 px-4 py-2 bg-action-active text-text-inverse rounded-md hover:bg-action-primary-hover transition-colors font-medium text-sm"
        >
          Начать этап
        </button>
      )}

      {status === 'completed' && (
        <div className="mt-3 text-center">
          <span className="text-sm font-medium text-semantic-success">✓ Завершено</span>
        </div>
      )}

      {status === 'locked' && (
        <div className="mt-3 text-center">
          <span className="text-sm text-text-hint">Заблокировано</span>
        </div>
      )}
    </div>
  );
};
