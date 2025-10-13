// Exchange offers list component (T028)
import React from 'react';
import { ExchangeOffer } from '../model/types';
import { ExchangeOfferCard } from './ExchangeOfferCard';

interface ExchangeOffersListProps {
  userId: number;
  sentOffers: ExchangeOffer[];
  receivedOffers: ExchangeOffer[];
  loading?: boolean;
  isTradesEnabled?: boolean;
  onCancelOffer?: (offerId: number) => void;
  onAcceptOffer?: (offerId: number) => void;
  onRejectOffer?: (offerId: number) => void;
}

export const ExchangeOffersList: React.FC<ExchangeOffersListProps> = ({
  userId,
  sentOffers,
  receivedOffers,
  loading = false,
  isTradesEnabled = true,
  onCancelOffer,
  onAcceptOffer,
  onRejectOffer,
}) => {
  // Filter only pending offers (active ones)
  const activeSentOffers = sentOffers.filter(offer => offer.status === 'pending');
  const activeReceivedOffers = receivedOffers.filter(offer => offer.status === 'pending');
  
  const hasOffers = activeSentOffers.length > 0 || activeReceivedOffers.length > 0;

  if (loading) {
    return (
      <div className="flex flex-col items-center mt-[60px] w-full">
        <div className="text-center text-gray-500 pt-[60px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p>Загрузка предложений...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center mt-[60px] w-full pb-4">
      {hasOffers ? (
        <div className="w-full">
          {/* Sent offers section */}
          {activeSentOffers.length > 0 && (
            <div className="mb-4 pt-[40px]">
              <h3 className="text-center text-lg font-bold text-gray-700 mb-4">
                Отправленные предложения ({activeSentOffers.length})
              </h3>
              {activeSentOffers.map((offer) => (
                <ExchangeOfferCard
                  key={`sent-${offer.id}`}
                  offer={offer}
                  userId={userId}
                  onCancel={onCancelOffer}
                />
              ))}
            </div>
          )}

          {/* Received offers section */}
          {activeReceivedOffers.length > 0 && (
            <div className="pt-4">
              <h3 className="text-center text-lg font-bold text-gray-700 mb-4">
                Полученные предложения ({activeReceivedOffers.length})
              </h3>
              {activeReceivedOffers.map((offer) => (
                <ExchangeOfferCard
                  key={`received-${offer.id}`}
                  offer={offer}
                  userId={userId}
                  onAccept={onAcceptOffer}
                  onReject={onRejectOffer}
                />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center text-[#696969] font-bold text-center pt-[60px]">
          {isTradesEnabled ? (
            <div className="flex flex-col items-center gap-3">
              <img src="/icons/trade.svg" alt="No Trade" className="w-[48px] h-[48px] opacity-50" />
              <div className="text-[14px]">
                У вас пока нет предложений обмена
              </div>
              <p className="text-xs text-gray-500 max-w-[280px]">
                Создайте новое предложение, чтобы обменяться предметами с другими игроками
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <img src="/icons/trade.svg" alt="Trade Disabled" className="w-[48px] h-[48px] opacity-30" />
              <div className="text-[14px]">
                Обмен отключён
              </div>
              <p className="text-xs text-gray-500 max-w-[280px]">
                Включите обмен в настройках, чтобы получать предложения
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

