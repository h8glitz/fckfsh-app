import React from 'react';
import { Friend, FriendOnlineStatus } from '../model/types';

interface FriendCardProps {
  friend: Friend;
  onClick?: (friend: Friend) => void;
  onRemove?: (friend: Friend) => void;
  showActions?: boolean;
  className?: string;
}

export const FriendCard: React.FC<FriendCardProps> = ({
  friend,
  onClick,
  onRemove,
  showActions = false,
  className = '',
}) => {
  const getOnlineStatusIndicator = () => {
    const statusConfig = {
      [FriendOnlineStatus.ONLINE]: {
        color: 'bg-status-online',
        label: 'В сети',
      },
      [FriendOnlineStatus.OFFLINE]: {
        color: 'bg-bg-muted',
        label: 'Не в сети',
      },
      [FriendOnlineStatus.AWAY]: {
        color: 'bg-status-away',
        label: 'Отошел',
      },
      [FriendOnlineStatus.BUSY]: {
        color: 'bg-status-offline',
        label: 'Занят',
      },
    };

    const config = statusConfig[friend.onlineStatus];

    return (
      <div className="relative">
        <div
          className={`absolute bottom-0 right-0 w-3 h-3 ${config.color} rounded-full border-2 border-bg-surface`}
        />
      </div>
    );
  };

  const formatLastOnline = (dateString?: string) => {
    if (!dateString || friend.onlineStatus === FriendOnlineStatus.ONLINE) return null;

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Только что';
    if (diffMins < 60) return `${diffMins} мин. назад`;
    if (diffHours < 24) return `${diffHours} ч. назад`;
    if (diffDays < 7) return `${diffDays} дн. назад`;

    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };

  return (
    <div
      className={`bg-bg-surface rounded-lg shadow-md hover:shadow-lg transition-shadow p-4 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={() => onClick?.(friend)}
    >
      <div className="flex items-center space-x-3">
        {/* Аватар с индикатором статуса */}
        <div className="relative flex-shrink-0">
          {friend.friendAvatar ? (
            <img
              src={friend.friendAvatar}
              alt={friend.friendName}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <img
              src="/icons/avatar.svg"
              alt="Default avatar"
              className="w-12 h-12 rounded-full object-cover bg-bg-active"
            />
          )}
          {getOnlineStatusIndicator()}
        </div>

        {/* Информация о друге */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <h4 className="text-base font-semibold text-text-primary truncate">{friend.friendName}</h4>
            {friend.friendLevel && (
              <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-status-info text-admin-info-text">
                Ур. {friend.friendLevel}
              </span>
            )}
          </div>

          {friend.friendUsername && (
            <p className="text-sm text-text-hint truncate">@{friend.friendUsername}</p>
          )}

          <p className="text-xs text-text-muted mt-1">
            {friend.onlineStatus === FriendOnlineStatus.ONLINE
              ? 'В сети'
              : formatLastOnline(friend.lastOnline)}
          </p>
        </div>

        {/* Дополнительная информация */}
        {friend.mutualFriendsCount !== undefined && friend.mutualFriendsCount > 0 && (
          <div className="flex-shrink-0 text-right">
            <p className="text-xs text-text-hint">Общих друзей</p>
            <p className="text-sm font-medium text-text-secondary">{friend.mutualFriendsCount}</p>
          </div>
        )}
      </div>

      {/* Действия */}
      {showActions && (
        <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-end space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Implement message functionality
            }}
            className="px-3 py-1 text-sm text-action-primary hover:text-admin-info-text font-medium"
          >
            Написать
          </button>
          {onRemove && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(friend);
              }}
              className="px-3 py-1 text-sm text-semantic-error hover:text-admin-error-warning-text font-medium"
            >
              Удалить
            </button>
          )}
        </div>
      )}
    </div>
  );
};
