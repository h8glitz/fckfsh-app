// Exchange offer card component (T027)
import React from 'react';
import { ExchangeOffer, ExchangeItem } from '../model/types';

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
    <div className="bg-white rounded-2xl p-5 mx-auto my-4 w-[85%] max-w-[320px]">
      <div className="text-[18px] font-bold text-center mb-3">
        {isReceived 
          ? `Предложение от ${otherUserName}`
          : `Предложение для ${otherUserName}`}
      </div>
      
      <div className="flex justify-between mb-4">
        {/* My item */}
        <div className="text-center">
          <p className="text-gray-500 mb-1 text-sm">Отдаёшь:</p>
          <div className="bg-gray-100 rounded-lg w-[120px] h-[100px] mx-auto flex items-center justify-center">
            {myItem?.image ? (
              <img 
                src={myItem.image} 
                alt={myItem.name} 
                className="w-[70%] h-[70%] object-contain" 
              />
            ) : (
              <div className="text-gray-400 text-xs">Нет предмета</div>
            )}
          </div>
          <p className="text-[12px] text-gray-700 mt-1">{myItem?.name || 'Не выбран'}</p>
        </div>
        
        {/* Exchange arrow */}
        <div className="flex items-center justify-center px-2">
          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        </div>
        
        {/* Their item */}
        <div className="text-center">
          <p className="text-gray-500 mb-1 text-sm">Получаешь:</p>
          <div className="bg-gray-100 rounded-lg w-[120px] h-[100px] mx-auto flex items-center justify-center">
            {theirItem?.image ? (
              <img 
                src={theirItem.image} 
                alt={theirItem.name} 
                className="w-[70%] h-[70%] object-contain" 
              />
            ) : (
              <div className="text-gray-400 text-xs">Нет предмета</div>
            )}
          </div>
          <p className="text-[12px] text-gray-700 mt-1">{theirItem?.name || 'Не выбран'}</p>
        </div>
      </div>
      
      {/* Action buttons */}
      {isReceived ? (
        <div className="flex space-x-2">
          <button 
            className="bg-[#333] text-white w-1/2 py-2 rounded-full font-bold text-center hover:bg-[#444] transition-colors"
            onClick={() => onAccept?.(offer.id)}
          >
            Принять
          </button>
          <button 
            className="bg-[#c0c0c0] text-white w-1/2 py-2 rounded-full font-bold text-center hover:bg-[#a0a0a0] transition-colors"
            onClick={() => onReject?.(offer.id)}
          >
            Отклонить
          </button>
        </div>
      ) : (
        <button 
          className="bg-[#c0c0c0] text-white w-full py-2 rounded-full font-bold text-center hover:bg-[#a0a0a0] transition-colors"
          onClick={() => onCancel?.(offer.id)}
        >
          Отменить
        </button>
      )}
    </div>
  );
};

// Helper functions
function getRarityColor(rarity: string): string {
  const colors: Record<string, string> = {
    common: 'bg-gray-200 text-gray-700',
    rare: 'bg-blue-200 text-blue-700',
    epic: 'bg-purple-200 text-purple-700',
    legendary: 'bg-yellow-200 text-yellow-700',
    mythic: 'bg-red-200 text-red-700',
  };
  return colors[rarity.toLowerCase()] || colors.common;
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700',
    accepted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    cancelled: 'bg-gray-100 text-gray-700',
    completed: 'bg-blue-100 text-blue-700',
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

