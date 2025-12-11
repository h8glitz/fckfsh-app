// Exchange offer card component (T027)
import React from 'react';
import { ExchangeOffer, ExchangeItem } from '../model/types';

// Радиальный градиент фона по редкости (от центра) - светлая тема
const getRarityGradient = (rarity?: string): string => {
  switch (rarity?.toUpperCase()) {
    case 'COMMON':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'RARE':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(50,100,255,0.34) 0%, rgba(114,150,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(58,100,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'EPIC':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(173,50,255,0.34) 0%, rgba(177,114,255,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(166,58,255,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    case 'MYTHIC':
    case 'LEGENDARY':
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(255,50,50,0.34) 0%, rgba(255,114,114,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(255,58,58,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
    default:
      return 'radial-gradient(63.41% 63.41% at 50% 50%, rgba(156,163,175,0.34) 0%, rgba(180,180,180,0.34) 30.61%, rgba(255,255,255,0.34) 79.82%), radial-gradient(50% 50% at 50% 50%, rgba(156,163,175,0.74) 0%, rgba(255,255,255,0) 87.02%), #FFFFFF';
  }
};

interface ExchangeOfferCardProps {
  offer: ExchangeOffer;
  userId: number;
  onCancel?: (offerId: number) => void;
  onAccept?: (offerId: number) => void;
  onReject?: (offerId: number) => void;
}

export const ExchangeOfferCard: React.FC<ExchangeOfferCardProps> = ({
  offer,
  userId,
  onCancel,
  onAccept,
  onReject,
}) => {
  const isReceived = offer.receiverId === userId;
  const isInitiator = offer.initiatorId === userId;

  // Get items based on whether user is initiator or receiver
  const myItems = isInitiator ? offer.initiatorItems : offer.receiverItems;
  const theirItems = isInitiator ? offer.receiverItems : offer.initiatorItems;
  const otherUserName = isInitiator ? offer.receiverName : offer.initiatorName;

  // Display first item from each side (simplified for now)
  const myItem = myItems?.[0];
  const theirItem = theirItems?.[0];

  return (
    <div className="bg-bg-surface rounded-2xl p-5 mx-auto my-4 w-[85%] max-w-[320px]">
      <div className="text-[18px] font-bold text-center mb-3">
        {isReceived ? `Предложение от ${otherUserName}` : `Предложение для ${otherUserName}`}
      </div>

      <div className="flex justify-between mb-4">
        {/* My item */}
        <div className="text-center w-[110px]">
          <p className="text-text-hint mb-1 text-sm">Отдаёшь:</p>
          <div
            className="rounded-[20px] w-full h-[130px] mx-auto flex items-center justify-center p-2"
            style={{ background: getRarityGradient(myItem?.rarity) }}
          >
            {myItem?.image ? (
              <img
                src={myItem.image}
                alt={myItem.name}
                className="max-w-[90%] max-h-[110px] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const parent = e.currentTarget.parentElement;
                  if (parent && !parent.querySelector('.placeholder')) {
                    const placeholder = document.createElement('div');
                    placeholder.className = 'placeholder text-text-muted text-xs text-center';
                    placeholder.textContent = myItem.name || 'Предмет';
                    parent.appendChild(placeholder);
                  }
                }}
              />
            ) : (
              <div className="text-text-muted text-xs">{myItem?.name || 'Нет предмета'}</div>
            )}
          </div>
          <p className="text-[12px] text-text-secondary mt-1 truncate">{myItem?.name || 'Не выбран'}</p>
        </div>

        {/* Exchange arrow */}
        <div className="flex items-center justify-center px-2 flex-shrink-0">
          <svg
            className="w-6 h-6 text-text-muted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
            />
          </svg>
        </div>

        {/* Their item */}
        <div className="text-center w-[110px]">
          <p className="text-text-hint mb-1 text-sm">Получаешь:</p>
          <div
            className="rounded-[20px] w-full h-[130px] mx-auto flex items-center justify-center p-2"
            style={{ background: getRarityGradient(theirItem?.rarity) }}
          >
            {theirItem?.image ? (
              <img
                src={theirItem.image}
                alt={theirItem.name}
                className="max-w-[90%] max-h-[110px] object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const parent = e.currentTarget.parentElement;
                  if (parent && !parent.querySelector('.placeholder')) {
                    const placeholder = document.createElement('div');
                    placeholder.className = 'placeholder text-text-muted text-xs text-center';
                    placeholder.textContent = theirItem.name || 'Предмет';
                    parent.appendChild(placeholder);
                  }
                }}
              />
            ) : (
              <div className="text-text-muted text-xs">{theirItem?.name || 'Нет предмета'}</div>
            )}
          </div>
          <p className="text-[12px] text-text-secondary mt-1 truncate">{theirItem?.name || 'Не выбран'}</p>
        </div>
      </div>

      {/* Action buttons */}
      {isReceived ? (
        <div className="flex space-x-2">
          <button
            className="bg-border-default text-text-inverse w-1/2 py-2 rounded-full font-bold text-center hover:bg-[#444] transition-colors"
            onClick={() => onAccept?.(offer.id)}
          >
            Принять
          </button>
          <button
            className="bg-ui-button-disabled text-text-inverse w-1/2 py-2 rounded-full font-bold text-center hover:bg-ui-button-secondary transition-colors"
            onClick={() => onReject?.(offer.id)}
          >
            Отклонить
          </button>
        </div>
      ) : (
        <div className="flex justify-center">
          <button
            className="text-text-inverse w-[50%] py-2 rounded-full font-bold text-center transition-colors"
            style={{ backgroundColor: '#BDBDBD' }}
            onClick={() => onCancel?.(offer.id)}
          >
            Отменить
          </button>
        </div>
      )}
    </div>
  );
};

// Helper functions
function getRarityColor(rarity: string): string {
  const colors: Record<string, string> = {
    common: 'bg-bg-hover text-text-secondary',
    rare: 'bg-rarity-rare text-action-primary',
    epic: 'bg-rarity-epic text-rarity-epic-text',
    legendary: 'bg-rarity-legendary text-status-pending-text',
    mythic: 'bg-rarity-mythic text-admin-error-text',
  };
  return colors[rarity.toLowerCase()] || colors.common;
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-status-pending text-status-pending-text',
    accepted: 'bg-status-success text-status-success-text',
    rejected: 'bg-admin-error-bg text-admin-error-text',
    cancelled: 'bg-bg-hover text-text-secondary',
    completed: 'bg-status-info text-action-primary',
  };
  return colors[status.toLowerCase()] || colors.pending;
}

function getStatusText(status: string): string {
  const texts: Record<string, string> = {
    pending: 'Ожидает',
    accepted: 'Принято',
    rejected: 'Отклонено',
    cancelled: 'Отменено',
    completed: 'Завершено',
  };
  return texts[status.toLowerCase()] || status;
}
