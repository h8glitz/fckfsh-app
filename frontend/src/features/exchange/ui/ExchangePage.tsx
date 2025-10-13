// Main exchange page component (T032)
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { useExchange } from '../model/useExchange';
import { ExchangeHeader } from './ExchangeHeader';
import { ExchangeOffersList } from './ExchangeOffersList';
import { ExchangeModal } from './ExchangeModal';
import { PlayerSelect } from './PlayerSelect';
import { WarningModal } from './WarningModal';
import { Inventory } from '@/features/inventory';
import { ExchangeItem } from '../model/types';
// @ts-ignore - services/api is a JS file
import { userService, userItemService } from '@/services/api';

export const ExchangePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isCreatingTradeRef = useRef(false);
  
  const {
    activeOffers,
    incomingOffers,
    isLoading,
    loadOffers,
    createOffer,
    acceptOffer,
    rejectOffer,
    cancelOffer,
  } = useExchange();

  const [isTradesEnabled, setIsTradesEnabled] = useState(true);
  const [showPlayerSelect, setShowPlayerSelect] = useState(false);
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState<{ id: number; name: string } | null>(null);
  const [selectedMyItem, setSelectedMyItem] = useState<ExchangeItem | null>(null);
  const [selectedPlayerItem, setSelectedPlayerItem] = useState<ExchangeItem | null>(null);
  const [showMyInventory, setShowMyInventory] = useState(false);
  const [showPlayerInventory, setShowPlayerInventory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load trade status on mount
  useEffect(() => {
    if (user && user.id) {
      fetchTradeStatus();
      // loadOffers вызывается автоматически в useExchange hook
    }
  }, [user]);

  const fetchTradeStatus = async () => {
    try {
      const response = await userService.getTradeStatus();
      setIsTradesEnabled(response.canReceiveTrades);
    } catch (error) {
      console.error('Error loading trade status:', error);
    }
  };

  const updateTradeStatus = async (canReceiveTrades: boolean) => {
    try {
      await userService.updateTradeStatus(canReceiveTrades);
      setIsTradesEnabled(canReceiveTrades);
    } catch (error) {
      console.error('Error updating trade status:', error);
    }
  };

  const handleToggleExchange = async () => {
    if (isTradesEnabled) {
      // Check for active offers before disabling
      const hasActiveOffers = activeOffers.length > 0 || incomingOffers.length > 0;
      if (hasActiveOffers) {
        setShowWarningModal(true);
      } else {
        await updateTradeStatus(false);
      }
    } else {
      await updateTradeStatus(true);
    }
  };

  const handleBackButton = () => {
    if (showPlayerSelect) {
      setShowPlayerSelect(false);
      setSearchText('');
    } else {
      navigate(-1);
    }
  };

  const handleExchangeClick = () => {
    setShowPlayerSelect(true);
  };

  const handlePlayerSelect = (player: { id: number; name: string }) => {
    setSelectedPlayer(player);
    setShowPlayerSelect(false);
    setShowExchangeModal(true);
  };

  const handleOpenMyInventory = () => {
    setShowMyInventory(true);
    setShowExchangeModal(false);
  };

  const handleOpenPlayerInventory = () => {
    setShowPlayerInventory(true);
    setShowExchangeModal(false);
  };

  const handleCloseModal = () => {
    setShowExchangeModal(false);
    setSelectedMyItem(null);
    setSelectedPlayerItem(null);
  };

  const handleSubmitExchange = async () => {
    // Защита от двойного вызова (debounce)
    if (isCreatingTradeRef.current) {
      return;
    }

    if (!selectedPlayer || !selectedMyItem || !selectedPlayerItem || isSubmitting) {
      return;
    }

    isCreatingTradeRef.current = true;
    setIsSubmitting(true);

    try {
      // Verify items exist using userItemId
      const myItem = await userItemService.getUserItemById(selectedMyItem.userItemId);
      const playerItem = await userItemService.getUserItemById(
        selectedPlayerItem.userItemId,
        selectedPlayer.id
      );

      if (!myItem || !playerItem) {
        alert('Один из выбранных предметов недоступен');
        return;
      }

      // Create trade offer
      const tradeData = {
        receiverId: selectedPlayer.id,
        initiatorItems: [{ userItemId: selectedMyItem.userItemId, quantity: 1 }],
        receiverItems: [{ userItemId: selectedPlayerItem.userItemId, quantity: 1 }],
        message: '',
      };
      
      await createOffer(tradeData);
      
      // createOffer already reloads offers, no need to reload again

      // Close modal and reset state
      setShowExchangeModal(false);
      setSelectedMyItem(null);
      setSelectedPlayerItem(null);
      setSelectedPlayer(null);
      
      alert('Предложение обмена отправлено!');
    } catch (error) {
      console.error('Error creating trade:', error);
      alert('Ошибка при создании обмена. Попробуйте ещё раз.');
    } finally {
      setIsSubmitting(false);
      isCreatingTradeRef.current = false; // Сбрасываем флаг
    }
  };

  const handleAcceptOffer = async (offerId: number) => {
    try {
      await acceptOffer(offerId);
      alert('Предложение принято!');
    } catch (error) {
      console.error('Error accepting offer:', error);
      alert('Ошибка при принятии предложения');
    }
  };

  const handleRejectOffer = async (offerId: number) => {
    try {
      await rejectOffer(offerId);
      alert('Предложение отклонено');
    } catch (error) {
      console.error('Error rejecting offer:', error);
      alert('Ошибка при отклонении предложения');
    }
  };

  const handleCancelOffer = async (offerId: number) => {
    try {
      await cancelOffer(offerId);
      alert('Предложение отменено');
    } catch (error) {
      console.error('Error canceling offer:', error);
      alert('Ошибка при отмене предложения');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#eaeaea] flex items-center justify-center">
        <p className="text-gray-500">Требуется авторизация</p>
      </div>
    );
  }

  // Render inventory views
  if (showMyInventory) {
    return (
      <Inventory
        selectionMode={true}
        title="Выберите свой предмет"
        onClose={() => {
          setShowMyInventory(false);
          setShowExchangeModal(true);
        }}
        onSelectItem={(item: any) => {
          setSelectedMyItem({
            id: item.id,
            name: item.name,
            image: item.image,
            rarity: item.rarity,
            category: '',
            userItemId: item.userItemId,
          });
        }}
        onConfirmSelection={() => {
          setShowMyInventory(false);
          setShowExchangeModal(true);
        }}
      />
    );
  }

  if (showPlayerInventory && selectedPlayer) {
    return (
      <Inventory
        selectionMode={true}
        title={`Инвентарь: ${selectedPlayer.name}`}
        userId={selectedPlayer.id}
        onClose={() => {
          setShowPlayerInventory(false);
          setShowExchangeModal(true);
        }}
        onSelectItem={(item: any) => {
          setSelectedPlayerItem({
            id: item.id,
            name: item.name,
            image: item.image,
            rarity: item.rarity,
            category: '',
            userItemId: item.userItemId,
          });
        }}
        onConfirmSelection={() => {
          setShowPlayerInventory(false);
          setShowExchangeModal(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#eaeaea] flex flex-col items-center pt-10 relative pb-[100px]">
      <ExchangeHeader
        showPlayerSelect={showPlayerSelect}
        isTradesEnabled={isTradesEnabled}
        searchText={searchText}
        onToggleExchange={handleToggleExchange}
        onBackClick={handleBackButton}
        onSearchChange={setSearchText}
      />

      {showPlayerSelect ? (
        <PlayerSelect
          searchText={searchText}
          onPlayerSelect={handlePlayerSelect}
        />
      ) : (
        <>
          <ExchangeOffersList
            userId={user.id}
            sentOffers={activeOffers}
            receivedOffers={incomingOffers}
            loading={isLoading}
            isTradesEnabled={isTradesEnabled}
            onCancelOffer={handleCancelOffer}
            onAcceptOffer={handleAcceptOffer}
            onRejectOffer={handleRejectOffer}
          />

          {isTradesEnabled && (
            <button
              className="bg-white text-[#505050] font-bold w-[250px] py-3 px-4 rounded-full shadow-md text-[16px] flex items-center justify-center absolute bottom-[115px] left-1/2 transform -translate-x-1/2 hover:bg-gray-100 transition-colors"
              onClick={handleExchangeClick}
            >
              <img src="/icons/trade.svg" alt="Trade Icon" className="w-[24px] h-[24px] mr-2" />
              Отправить предложение
            </button>
          )}
        </>
      )}

      {showExchangeModal && (
        <ExchangeModal
          selectedMyItem={selectedMyItem}
          selectedPlayerItem={selectedPlayerItem}
          isSubmitting={isSubmitting}
          onOpenMyInventory={handleOpenMyInventory}
          onOpenPlayerInventory={handleOpenPlayerInventory}
          onSubmit={handleSubmitExchange}
          onClose={handleCloseModal}
        />
      )}

      {showWarningModal && (
        <WarningModal
          onClose={() => setShowWarningModal(false)}
          onForceDisable={async () => {
            await updateTradeStatus(false);
            setShowWarningModal(false);
          }}
        />
      )}
    </div>
  );
};

