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
  className = '' 
}) => {
  const getOnlineStatusIndicator = () => {
    const statusConfig = {
      [FriendOnlineStatus.ONLINE]: {
        color: 'bg-green-400',
        label: 'В сети',
      },
      [FriendOnlineStatus.OFFLINE]: {
        color: 'bg-gray-400',
        label: 'Не в сети',
      },
      [FriendOnlineStatus.AWAY]: {
        color: 'bg-yellow-400',
        label: 'Отошел',
      },
      [FriendOnlineStatus.BUSY]: {
        color: 'bg-red-400',
        label: 'Занят',
      },
    };

    const config = statusConfig[friend.onlineStatus];

    return (
      <div className="relative">
        <div className={`absolute bottom-0 right-0 w-3 h-3 ${config.color} rounded-full border-2 border-white`} />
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
      className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-4 ${onClick ? 'cursor-pointer' : ''} ${className}`}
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
              className="w-12 h-12 rounded-full object-cover bg-gray-300"
            />
          )}
          {getOnlineStatusIndicator()}
        </div>

        {/* Информация о друге */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <h4 className="text-base font-semibold text-gray-900 truncate">
              {friend.friendName}
            </h4>
            {friend.friendLevel && (
              <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                Ур. {friend.friendLevel}
              </span>
            )}
          </div>
          
          {friend.friendUsername && (
            <p className="text-sm text-gray-500 truncate">@{friend.friendUsername}</p>
          )}
          
          <p className="text-xs text-gray-400 mt-1">
            {friend.onlineStatus === FriendOnlineStatus.ONLINE 
              ? 'В сети' 
              : formatLastOnline(friend.lastOnline)}
          </p>
        </div>

        {/* Дополнительная информация */}
        {friend.mutualFriendsCount !== undefined && friend.mutualFriendsCount > 0 && (
          <div className="flex-shrink-0 text-right">
            <p className="text-xs text-gray-500">Общих друзей</p>
            <p className="text-sm font-medium text-gray-700">{friend.mutualFriendsCount}</p>
          </div>
        )}
      </div>

      {/* Действия */}
      {showActions && (
        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-end space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              // TODO: Implement message functionality
            }}
            className="px-3 py-1 text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Написать
          </button>
          {onRemove && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(friend);
              }}
              className="px-3 py-1 text-sm text-red-600 hover:text-red-800 font-medium"
            >
              Удалить
            </button>
          )}
        </div>
      )}
    </div>
  );
};