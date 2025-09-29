import React from 'react';
import { TradeOffer } from '../model/types';
import { TradeStatusBadge } from './TradeStatusBadge';

interface TradeOfferCardProps {
  offer: TradeOffer;
  currentUserId: number;
  onAccept?: () => void;
  onReject?: () => void;
  onCancel?: () => void;
  className?: string;
}

export const TradeOfferCard: React.FC<TradeOfferCardProps> = ({
  offer,
  currentUserId,
  onAccept,
  onReject,
  onCancel,
  className = '',
}) => {
  const isIncoming = offer.toUserId === currentUserId;
  const canRespond = isIncoming && offer.status === 'pending';
  const canCancel = !isIncoming && offer.status === 'pending';

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 ${className}`}>
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <img 
            src={offer.fromUserAvatar || '/icons/avatar.svg'} 
            alt={offer.fromUserName}
            className="w-10 h-10 rounded-full"
          />
          <div>
            <div className="font-semibold">
              {isIncoming ? offer.fromUserName : offer.toUserName}
            </div>
            <div className="text-xs text-gray-500">
              {new Date(offer.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
        
        <TradeStatusBadge status={offer.status} />
      </div>

      {/* Trade Items */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Offered Items */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            {isIncoming ? 'Предлагает' : 'Вы предлагаете'}
          </h4>
          <div className="space-y-2">
            {offer.offeredItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-8 h-8 rounded"
                />
                <div className="flex-1">
                  <div className="text-sm">{item.name}</div>
                  {item.quantity > 1 && (
                    <div className="text-xs text-gray-500">x{item.quantity}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Requested Items */}
        <div>
          <h4 className="text-sm font-semibold text-gray-700 mb-2">
            {isIncoming ? 'Хочет получить' : 'Вы хотите'}
          </h4>
          <div className="space-y-2">
            {offer.requestedItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-8 h-8 rounded"
                />
                <div className="flex-1">
                  <div className="text-sm">{item.name}</div>
                  {item.quantity > 1 && (
                    <div className="text-xs text-gray-500">x{item.quantity}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Message */}
      {offer.message && (
        <div className="mb-4 p-3 bg-gray-100 rounded text-sm">
          {offer.message}
        </div>
      )}

      {/* Actions */}
      {(canRespond || canCancel) && (
        <div className="flex gap-2">
          {canRespond && (
            <>
              <button
                onClick={onAccept}
                className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded font-semibold text-sm"
              >
                Принять
              </button>
              <button
                onClick={onReject}
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded font-semibold text-sm"
              >
                Отклонить
              </button>
            </>
          )}
          {canCancel && (
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded font-semibold text-sm"
            >
              Отменить
            </button>
          )}
        </div>
      )}

      {/* Expiration */}
      {offer.expiresAt && offer.status === 'pending' && (
        <div className="mt-2 text-xs text-center text-gray-500">
          Истекает: {new Date(offer.expiresAt).toLocaleDateString()}
        </div>
      )}
    </div>
  );
};