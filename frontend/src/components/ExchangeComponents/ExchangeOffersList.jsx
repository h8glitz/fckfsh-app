import React, { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import ExchangeOfferCard from "./ExchangeOfferCard";
import { useTranslation } from "../../utils/i18n";

const ExchangeOffersList = ({
  exchangeOffers,
  receivedOffers,
  isToggled,
  handleCancelOffer,
  handleAcceptOffer,
  handleRejectOffer
}) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const userId = user?.id;

  const hasOffers = exchangeOffers.length > 0 || receivedOffers.length > 0;

  useEffect(() => {
    console.log('ExchangeOffersList обновлен:');
    console.log('Отправленные предложения:', exchangeOffers);
    console.log('Полученные предложения:', receivedOffers);
  }, [exchangeOffers, receivedOffers]);

  return (
    <div className="flex flex-col items-center mt-[60px] w-full">
      {hasOffers ? (
        <div className="w-full">
          {/* Секция отправленных предложений */}
          {exchangeOffers.length > 0 && (
            <div className="mb-4 pt-[40px]">
              {exchangeOffers.map(offer => {
                const myTrade = offer.TradeItems.find(ti => ti.userId === userId);
                const otherTrade = offer.TradeItems.find(ti => ti.userId !== userId);
                const myItem = myTrade?.UserItem && {
                  id: myTrade.UserItem.id,
                  name: myTrade.UserItem.Item.name,
                  image: myTrade.UserItem.Item.image
                };
                const playerItem = otherTrade?.UserItem && {
                  id: otherTrade.UserItem.id,
                  name: otherTrade.UserItem.Item.name,
                  image: otherTrade.UserItem.Item.image
                };
                return (
                  <ExchangeOfferCard
                    key={`sent-${offer.id}`}
                    offer={{ ...offer, player: offer.receiver, myItem, playerItem }}
                    onCancel={() => handleCancelOffer(offer.id)}
                  />
                );
              })}
            </div>
          )}

          {/* Секция полученных предложений */}
          {receivedOffers.length > 0 && (
            <div>
              {receivedOffers.map(offer => {
                const myTrade = offer.TradeItems.find(ti => ti.userId === userId);
                const otherTrade = offer.TradeItems.find(ti => ti.userId !== userId);
                const myItem = myTrade?.UserItem && {
                  id: myTrade.UserItem.id,
                  name: myTrade.UserItem.Item.name,
                  image: myTrade.UserItem.Item.image
                };
                const playerItem = otherTrade?.UserItem && {
                  id: otherTrade.UserItem.id,
                  name: otherTrade.UserItem.Item.name,
                  image: otherTrade.UserItem.Item.image
                };
                return (
                  <ExchangeOfferCard
                    key={`received-${offer.id}`}
                    offer={{ ...offer, player: offer.initiator, myItem, playerItem }}
                    isReceived
                    onAccept={() => handleAcceptOffer(offer.id)}
                    onReject={() => handleRejectOffer(offer.id)}
                  />
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center text-[#696969] font-bold text-center pt-[60px]">
          {isToggled ? (
            <>
              <div className="flex items-center justify-center gap-2 text-sm mb-[-4px]">
                <img src="/icons/trade.svg" alt="No Trade" className="w-[22px] h-[22px]" />
                <span>{t('exchange.noOffers')}</span>
              </div>
              <span className="text-[14px]">{t('exchange.noOffersSuffix')}</span>
            </>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2 text-sm mb-[-4px]">
                <img src="/icons/trade.svg" alt="Trade Disabled" className="w-[22px] h-[22px]" />
                <span>{t('exchange.disabledOffers')}</span>
              </div>
              <span className="text-[14px]">{t('exchange.noOffersSuffix')}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ExchangeOffersList;