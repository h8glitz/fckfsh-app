import React from 'react';
import { LeaderboardEntry } from '../model/types';

interface ShowLeaderboardProps {
  entries: LeaderboardEntry[];
  currentUserId?: number;
  showTopOnly?: boolean;
  className?: string;
}

export const ShowLeaderboard: React.FC<ShowLeaderboardProps> = ({
  entries,
  currentUserId,
  showTopOnly = false,
  className = '',
}) => {
  const displayEntries = showTopOnly ? entries.slice(0, 10) : entries;

  const getRankBadge = (position: number) => {
    if (position === 1) {
      return (
        <div className="w-8 h-8 bg-status-away rounded-full flex items-center justify-center relative">
          <img src="/icons/stars.svg" alt="Winner" className="w-5 h-5" />
        </div>
      );
    }

    if (position === 2) {
      return (
        <div className="w-8 h-8 bg-bg-active rounded-full flex items-center justify-center">
          <span className="text-sm font-bold text-text-secondary">2</span>
        </div>
      );
    }

    if (position === 3) {
      return (
        <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center">
          <span className="text-sm font-bold text-orange-900">3</span>
        </div>
      );
    }

    return (
      <div className="w-8 h-8 flex items-center justify-center">
        <span className="text-lg font-semibold text-text-subtle">{position}</span>
      </div>
    );
  };

  const getChangeIndicator = (change?: number) => {
    if (!change || change === 0) return null;

    if (change > 0) {
      return (
        <div className="flex items-center text-semantic-success text-sm">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z"
              clipRule="evenodd"
            />
          </svg>
          <span className="ml-0.5">{change}</span>
        </div>
      );
    }

    return (
      <div className="flex items-center text-semantic-error text-sm">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
        <span className="ml-0.5">{Math.abs(change)}</span>
      </div>
    );
  };

  return (
    <div className={`bg-bg-surface rounded-lg shadow-md ${className}`}>
      <div className="px-4 py-3 border-b border-border-subtle">
        <h3 className="text-lg font-semibold text-text-primary">Таблица лидеров</h3>
      </div>

      <div className="divide-y divide-gray-100">
        {displayEntries.map((entry) => {
          const isCurrentUser = entry.userId === currentUserId;

          return (
            <div
              key={entry.userId}
              className={`px-4 py-3 flex items-center space-x-3 hover:bg-bg-secondary transition-colors ${
                isCurrentUser ? 'bg-action-hover' : ''
              }`}
            >
              {/* Позиция */}
              <div className="flex-shrink-0">{getRankBadge(entry.position)}</div>

              {/* Аватар и имя */}
              <div className="flex items-center flex-1 min-w-0">
                {entry.userAvatar ? (
                  <img
                    src={entry.userAvatar}
                    alt={entry.userName}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-bg-active flex items-center justify-center flex-shrink-0">
                    <span className="text-text-subtle font-medium">
                      {entry.userName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="ml-3 truncate">
                  <p
                    className={`text-sm font-medium ${isCurrentUser ? 'text-blue-darkest' : 'text-text-primary'}`}
                  >
                    {entry.userName}
                    {isCurrentUser && <span className="ml-1 text-xs">(Вы)</span>}
                  </p>
                  <p className="text-xs text-text-hint">Этапов: {entry.completedStages}</p>
                </div>
              </div>

              {/* Изменение позиции */}
              <div className="flex-shrink-0">{getChangeIndicator(entry.change)}</div>

              {/* Очки */}
              <div className="flex-shrink-0 text-right">
                <p className="text-lg font-bold text-text-primary">{entry.score}</p>
                <p className="text-xs text-text-hint">очков</p>
              </div>
            </div>
          );
        })}
      </div>

      {showTopOnly && entries.length > 10 && (
        <div className="px-4 py-3 border-t border-border-subtle text-center">
          <button className="text-sm text-action-primary hover:text-admin-info-text font-medium">
            Показать всех участников ({entries.length})
          </button>
        </div>
      )}

      {entries.length === 0 && (
        <div className="px-4 py-8 text-center text-text-hint">
          <p>Пока нет участников</p>
        </div>
      )}
    </div>
  );
};
