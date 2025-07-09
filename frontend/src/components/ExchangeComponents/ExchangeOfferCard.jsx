import React from "react";
import { useTranslation } from "../../utils/i18n";

const ExchangeOfferCard = ({ 
  offer, 
  onCancel, 
  onAccept, 
  onReject, 
  isReceived = false 
}) => {
  const { t } = useTranslation();
  
  return (
    <div className="bg-white rounded-2xl p-5  mx-auto my-4 w-[85%] max-w-[320px]">
      <div className="text-[18px] font-bold text-center mb-3">
        {isReceived 
          ? `${t('exchange.offerFrom')} ${offer.player?.username || offer.player?.name || ''}`
          : `${t('exchange.offerTo')} ${offer.player?.username || offer.player?.name || ''}`}
      </div>
      
      <div className="flex justify-between mb-4">
        <div className="text-center">
          <p className="text-gray-500 mb-1">{t('exchange.giving')}:</p>
          <div className="bg-white rounded-lg w-[120px] h-[100px] mx-auto flex items-center justify-center">
            <img src={offer.myItem?.image || ''} alt={offer.myItem?.name || ''} className="w-[70%] h-[70%] object-contain" />
          </div>
          {/* Удалён статический бренд, теперь отображается только имя предмета */}
          <p className="text-[12px] text-gray-700">{offer.myItem?.name}</p>
        </div>
        
        <div className="text-center">
          <p className="text-gray-500 mb-1">{t('exchange.receiving')}:</p>
          <div className="bg-white rounded-lg w-[120px] h-[100px] mx-auto flex items-center justify-center">
            <img src={offer.playerItem?.image || ''} alt={offer.playerItem?.name || ''} className="w-[70%] h-[70%] object-contain" />
          </div>
          {/* Удалён статический бренд, теперь отображается только имя предмета */}
          <p className="text-[12px] text-gray-700">{offer.playerItem?.name}</p>
        </div>
      </div>
      
      {isReceived ? (
        <div className="flex space-x-2">
          <button 
            className="bg-[#333] text-white w-1/2 py-2 rounded-full font-bold text-center"
            onClick={onAccept}
          >
            {t('exchange.accept')}
          </button>
          <button 
            className="bg-[#c0c0c0] text-white w-1/2 py-2 rounded-full font-bold text-center"
            onClick={onReject}
          >
            {t('exchange.reject')}
          </button>
        </div>
      ) : (
        <button 
          className="bg-[#c0c0c0] text-white w-full py-2 rounded-full font-bold text-center"
          onClick={() => onCancel(offer.id)}
        >
          {t('exchange.cancel')}
        </button>
      )}
    </div>
  );
};

export default ExchangeOfferCard; 