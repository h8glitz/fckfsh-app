import React from 'react';
import { FriendRequest, FriendRequestStatus } from '../model/types';

interface FriendRequestCardProps {
  request: FriendRequest;
  isIncoming?: boolean;
  onAccept?: (request: FriendRequest) => void;
  onDecline?: (request: FriendRequest) => void;
  onCancel?: (request: FriendRequest) => void;
  onClick?: (request: FriendRequest) => void;
  className?: string;
}

export const FriendRequestCard: React.FC<FriendRequestCardProps> = ({ 
  request,
  isIncoming = true,
  onAccept,
  onDecline,
  onCancel,
  onClick,
  className = '' 
}) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Сегодня';
    if (diffDays === 1) return 'Вчера';
    if (diffDays < 7) return `${diffDays} дн. назад`;
    
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  };

  const getStatusBadge = () => {
    const statusConfig = {
      [FriendRequestStatus.PENDING]: {
        label: 'Ожидает',
        bgColor: 'bg-yellow-100',
        textColor: 'text-yellow-800',
      },
      [FriendRequestStatus.ACCEPTED]: {
        label: 'Принято',
        bgColor: 'bg-green-100',
        textColor: 'text-green-800',
      },
      [FriendRequestStatus.DECLINED]: {
        label: 'Отклонено',
        bgColor: 'bg-red-100',
        textColor: 'text-red-800',
      },
      [FriendRequestStatus.CANCELLED]: {
        label: 'Отменено',
        bgColor: 'bg-gray-100',
        textColor: 'text-gray-800',
      },
    };

    const config = statusConfig[request.status];

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bgColor} ${config.textColor}`}>
        {config.label}
      </span>
    );
  };

  const isPending = request.status === FriendRequestStatus.PENDING;
  const user = isIncoming ? {
    name: request.fromUserName,
    username: request.fromUserUsername,
    avatar: request.fromUserAvatar,
    level: request.fromUserLevel,
  } : {
    name: request.toUserName || `Пользователь #${request.toUserId}`,
    username: undefined,
    avatar: undefined,
    level: undefined,
  };

  return (
    <div 
      className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-4 ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={() => onClick?.(request)}
    >
      {/* Заголовок с информацией о пользователе */}
      <div className="flex items-start space-x-3 mb-3">
        {/* Аватар */}
        <div className="flex-shrink-0">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
              <span className="text-gray-600 font-medium text-lg">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Информация */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <h4 className="text-base font-semibold text-gray-900 truncate">
                {user.name}
              </h4>
              {user.level && (
                <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                  Ур. {user.level}
                </span>
              )}
            </div>
            {getStatusBadge()}
          </div>
          
          {user.username && (
            <p className="text-sm text-gray-500 truncate">@{user.username}</p>
          )}
          
          <p className="text-xs text-gray-400 mt-1">
            {isIncoming ? 'Хочет добавить вас в друзья' : 'Вы отправили запрос'} • {formatDate(request.createdAt)}
          </p>
        </div>
      </div>

      {/* Сообщение */}
      {request.message && (
        <div className="bg-gray-50 rounded p-3 mb-3">
          <p className="text-sm text-gray-600 italic">"{request.message}"</p>
        </div>
      )}

      {/* Действия для входящих запросов */}
      {isIncoming && isPending && (onAccept || onDecline) && (
        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-gray-100">
          {onDecline && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDecline(request);
              }}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
            >
              Отклонить
            </button>
          )}
          {onAccept && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAccept(request);
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
            >
              Принять
            </button>
          )}
        </div>
      )}

      {/* Действия для исходящих запросов */}
      {!isIncoming && isPending && onCancel && (
        <div className="flex items-center justify-end pt-3 border-t border-gray-100">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCancel(request);
            }}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
          >
            Отменить запрос
          </button>
        </div>
      )}

      {/* Информация о времени ответа */}
      {request.respondedAt && request.status !== FriendRequestStatus.PENDING && (
        <div className="text-xs text-gray-500 text-right mt-2">
          {request.status === FriendRequestStatus.ACCEPTED ? 'Принято' : 'Отклонено'} {formatDate(request.respondedAt)}
        </div>
      )}
    </div>
  );
};