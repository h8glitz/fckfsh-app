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
  className = '',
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
        bgColor: 'bg-status-pending',
        textColor: 'text-yellow-dark',
      },
      [FriendRequestStatus.ACCEPTED]: {
        label: 'Принято',
        bgColor: 'bg-status-success',
        textColor: 'text-status-success-text',
      },
      [FriendRequestStatus.DECLINED]: {
        label: 'Отклонено',
        bgColor: 'bg-admin-error-bg',
        textColor: 'text-admin-error-warning-text',
      },
      [FriendRequestStatus.CANCELLED]: {
        label: 'Отменено',
        bgColor: 'bg-bg-hover',
        textColor: 'text-text-primary',
      },
    };

    const config = statusConfig[request.status];

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${config.bgColor} ${config.textColor}`}
      >
        {config.label}
      </span>
    );
  };

  const isPending = request.status === FriendRequestStatus.PENDING;
  const user = isIncoming
    ? {
        name: request.fromUserName,
        username: request.fromUserUsername,
        avatar: request.fromUserAvatar,
        level: request.fromUserLevel,
      }
    : {
        name: request.toUserName || `Пользователь #${request.toUserId}`,
        username: undefined,
        avatar: undefined,
        level: undefined,
      };

  return (
    <div
      className={`bg-bg-surface rounded-lg shadow-md hover:shadow-lg transition-shadow p-4 ${onClick ? 'cursor-pointer' : ''} ${className}`}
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
            <div className="w-12 h-12 rounded-full bg-bg-active flex items-center justify-center">
              <span className="text-text-subtle font-medium text-lg">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>

        {/* Информация */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <h4 className="text-base font-semibold text-text-primary truncate">{user.name}</h4>
              {user.level && (
                <span className="flex-shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-status-info text-admin-info-text">
                  Ур. {user.level}
                </span>
              )}
            </div>
            {getStatusBadge()}
          </div>

          {user.username && <p className="text-sm text-text-hint truncate">@{user.username}</p>}

          <p className="text-xs text-text-muted mt-1">
            {isIncoming ? 'Хочет добавить вас в друзья' : 'Вы отправили запрос'} •{' '}
            {formatDate(request.createdAt)}
          </p>
        </div>
      </div>

      {/* Сообщение */}
      {request.message && (
        <div className="bg-bg-secondary rounded p-3 mb-3">
          <p className="text-sm text-text-subtle italic">"{request.message}"</p>
        </div>
      )}

      {/* Действия для входящих запросов */}
      {isIncoming && isPending && (onAccept || onDecline) && (
        <div className="flex items-center justify-end space-x-2 pt-3 border-t border-border-subtle">
          {onDecline && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDecline(request);
              }}
              className="px-4 py-2 text-sm font-medium text-text-secondary bg-bg-hover rounded-md hover:bg-bg-hover transition-colors"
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
              className="px-4 py-2 text-sm font-medium text-text-inverse bg-action-active rounded-md hover:bg-action-primary-hover transition-colors"
            >
              Принять
            </button>
          )}
        </div>
      )}

      {/* Действия для исходящих запросов */}
      {!isIncoming && isPending && onCancel && (
        <div className="flex items-center justify-end pt-3 border-t border-border-subtle">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onCancel(request);
            }}
            className="px-4 py-2 text-sm font-medium text-text-secondary bg-bg-hover rounded-md hover:bg-bg-hover transition-colors"
          >
            Отменить запрос
          </button>
        </div>
      )}

      {/* Информация о времени ответа */}
      {request.respondedAt && request.status !== FriendRequestStatus.PENDING && (
        <div className="text-xs text-text-hint text-right mt-2">
          {request.status === FriendRequestStatus.ACCEPTED ? 'Принято' : 'Отклонено'}{' '}
          {formatDate(request.respondedAt)}
        </div>
      )}
    </div>
  );
};
