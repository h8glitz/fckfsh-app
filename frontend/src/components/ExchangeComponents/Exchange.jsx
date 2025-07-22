import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { tradeService } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ExchangeHeader from "./ExchangeHeader";
import PlayerSelect from "./PlayerSelect";
import ExchangeOffersList from "./ExchangeOffersList";
import ExchangeModal from "./ExchangeModal";
import Inventory from "../Inventory";
import WarningModal from "./WarningModal";
import { userService } from "../../services/api";
import { userItemService } from "../../services/api";
import { useTranslation } from "../../utils/i18n";

const Exchange = () => {
  const [isToggled, setIsToggled] = useState(true);
  const [showPlayerSelect, setShowPlayerSelect] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [showExchangeModal, setShowExchangeModal] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [showMyInventory, setShowMyInventory] = useState(false);
  const [showPlayerInventory, setShowPlayerInventory] = useState(false);
  const [selectedMyItem, setSelectedMyItem] = useState(null);
  const [selectedPlayerItem, setSelectedPlayerItem] = useState(null);
  const [exchangeOffers, setExchangeOffers] = useState([]);
  const [receivedOffers, setReceivedOffers] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedInventoryItem, setSelectedInventoryItem] = useState(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useTranslation();

  // Загрузка предложений обмена и статуса трейдов при первом рендере компонента
  useEffect(() => {
    if (user && user.id) {
      fetchExchangeOffers();
      fetchTradeStatus();
    }
  }, [user]);

  // Загрузка статуса трейдов из базы данных
  const fetchTradeStatus = async () => {
    try {
      const response = await userService.getTradeStatus();
      setIsToggled(response.canReceiveTrades);
    } catch (error) {
      console.error('Ошибка при загрузке статуса трейдов:', error);
      // Оставляем значение по умолчанию (true)
    }
  };

  const fetchExchangeOffers = async () => {
    try {
      // Устанавливаем временное состояние загрузки, если нужно
      // setIsLoading(true);
      
      // Получаем отправленные трейды
      let sentTrades = [];
      try {
        sentTrades = await tradeService.getSentTrades();
        console.log('Загружены отправленные трейды:', sentTrades);
      } catch (sentError) {
        console.error('Ошибка при загрузке отправленных трейдов:', sentError);
      }
      
      // Получаем полученные трейды
      let receivedTrades = [];
      try {
        receivedTrades = await tradeService.getReceivedTrades();
        console.log('Загружены полученные трейды:', receivedTrades);
      } catch (receivedError) {
        console.error('Ошибка при загрузке полученных трейдов:', receivedError);
      }
      
      // Обновляем состояния
      setExchangeOffers(sentTrades || []);
      setReceivedOffers(receivedTrades || []);
    } catch (error) {
      console.error("Ошибка при загрузке предложений обмена:", error);
    } finally {
      // Сбрасываем состояние загрузки, если нужно
      // setIsLoading(false);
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

  const handleCloseInventory = () => {
    setShowMyInventory(false);
    setShowPlayerInventory(false);
    setShowExchangeModal(true);
  };

  // Поиск игрока по имени
  useEffect(() => {
    const searchUser = async () => {
      if (searchText.trim().length > 0) {
        try {
          const results = await userService.searchUsers(searchText);
          // Преобразуем результаты поиска в нужный формат
          const formattedResults = results.map(user => ({
            id: user.id,
            name: user.username,
            avatar: user.avatar || "/icons/avatar.svg",
            status: t('exchange.user')
          }));
          setSearchResults(formattedResults);
        } catch (error) {
          console.error("Ошибка при поиске пользователей:", error);
          setSearchResults([]);
        }
      } else {
        setSearchResults([]);
      }
    };

    // Добавляем задержку для уменьшения количества запросов
    const timeoutId = setTimeout(() => {
      searchUser();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchText]);

  const hasActiveOffers = () => {
    console.log('Проверка активных предложений:');
    console.log('Отправленные:', exchangeOffers.length);
    console.log('Полученные:', receivedOffers.length);
    return exchangeOffers.length > 0 || receivedOffers.length > 0;
  };

  // Обработчик переключения статуса трейда
  const handleToggleExchange = async () => {
    console.log('Попытка переключения статуса трейда');
    
    if (isToggled) {
      // Если пытаемся выключить, проверяем наличие активных предложений
      const activeOffers = hasActiveOffers();
      console.log('Есть активные предложения:', activeOffers);
      
      if (activeOffers) {
        console.log('Показываем предупреждение');
        setShowWarningModal(true);
      } else {
        console.log('Выключаем трейд');
        await updateTradeStatus(false);
      }
    } else {
      // Включение всегда разрешено
      console.log('Включаем трейд');
      await updateTradeStatus(true);
    }
  };

  // Обновление статуса трейдов в базе данных
  const updateTradeStatus = async (canReceiveTrades) => {
    try {
      await userService.updateTradeStatus(canReceiveTrades);
      setIsToggled(canReceiveTrades);
      console.log('Статус трейдов обновлен:', canReceiveTrades);
    } catch (error) {
      console.error('Ошибка при обновлении статуса трейдов:', error);
      // В случае ошибки не меняем состояние переключателя
    }
  };

  const handleCloseWarningModal = () => {
    setShowWarningModal(false);
  };

  const handleExchangeClick = () => {
    setShowPlayerSelect(true);
  };

  const handlePlayerSearch = (e) => {
    setSearchText(e.target.value);
  };

  const handlePlayerSelect = (player) => {
    setSelectedPlayer(player);
    setShowExchangeModal(true);
  };

  const handleCloseModal = () => {
    setShowExchangeModal(false);
    setSelectedMyItem(null);
    setSelectedPlayerItem(null);
  };

  const handleOpenMyInventory = () => {
    setShowMyInventory(true);
    setShowExchangeModal(false);
    setSelectedInventoryItem(null);
  };

  const handleOpenPlayerInventory = () => {
    setShowPlayerInventory(true);
    setShowExchangeModal(false);
    setSelectedInventoryItem(null);
  };

  const handleAcceptOffer = async (offerId) => {
    try {
      // Отображаем индикатор загрузки, если нужно
      // setIsProcessing(offerId);
      
      // Принимаем трейд
      await tradeService.acceptTrade(offerId);
      
      // Обновляем список трейдов
      fetchExchangeOffers();
      
      // Показываем уведомление об успехе
      alert(t('exchange.successAccept'));
    } catch (error) {
      console.error("Ошибка при принятии предложения:", error);
      alert(t('exchange.failAccept'));
    } finally {
      // Сбрасываем индикатор загрузки, если нужно
      // setIsProcessing(null);
    }
  };

  const handleRejectOffer = async (offerId) => {
    try {
      // Отображаем индикатор загрузки, если нужно
      // setIsProcessing(offerId);
      
      // Отклоняем трейд
      await tradeService.rejectTrade(offerId);
      
      // Обновляем список трейдов
      fetchExchangeOffers();
      
      // Показываем уведомление об успехе
      alert(t('exchange.successReject'));
    } catch (error) {
      console.error("Ошибка при отклонении предложения:", error);
      alert(t('exchange.failReject'));
    } finally {
      // Сбрасываем индикатор загрузки, если нужно
      // setIsProcessing(null);
    }
  };

  const handleCancelOffer = async (offerId) => {
    try {
      // Отображаем индикатор загрузки, если нужно
      // setIsProcessing(offerId);
      
      // Отменяем трейд
      await tradeService.cancelTrade(offerId);
      
      // Обновляем список трейдов
      fetchExchangeOffers();
      
      // Показываем уведомление об успехе
      alert(t('exchange.successCancel'));
    } catch (error) {
      console.error("Ошибка при отмене предложения:", error);
      alert(t('exchange.failCancel'));
    } finally {
      // Сбрасываем индикатор загрузки, если нужно
      // setIsProcessing(null);
    }
  };

  const handleConfirmItemSelection = () => {
    if (selectedInventoryItem) {
      if (showMyInventory) {
        setSelectedMyItem(selectedInventoryItem);
      } 
      else if (showPlayerInventory) {
        setSelectedPlayerItem(selectedInventoryItem);
      }
      
      setShowMyInventory(false);
      setShowPlayerInventory(false);
      setShowExchangeModal(true);
      setSelectedInventoryItem(null);
    }
  };

  const handleSubmitExchange = async () => {
    if (selectedPlayer && selectedMyItem && selectedPlayerItem) {
      // Предотвращаем множественные запросы
      if (isSubmitting) return;
      
      setIsSubmitting(true);
      
      try {
        // Упрощаем структуру данных для минимизации возможных проблем
        const simplifiedTradeData = {
          receiverId: selectedPlayer.id,
          initiatorItems: [{ userItemId: parseInt(selectedMyItem.id), quantity: 1 }],
          receiverItems: [{ userItemId: parseInt(selectedPlayerItem.id), quantity: 1 }],
          message: ''
        };
        
        console.log('Отправка упрощенного трейда:', simplifiedTradeData);
        
        try {
          const myItem = await userItemService.getUserItemById(selectedMyItem.id);
          const playerItem = await userItemService.getUserItemById(selectedPlayerItem.id, selectedPlayer.id);
          
          console.log('Мой предмет:', myItem);
          console.log('Предмет игрока:', playerItem);
          
          if (!myItem) {
            throw new Error(t('exchange.itemNotAvailable'));
          }
          
          if (!playerItem) {
            throw new Error(t('exchange.playerItemNotAvailable'));
          }
        } catch (itemCheckError) {
          console.error("Ошибка при проверке предметов:", itemCheckError);
          alert(itemCheckError.message || t('exchange.failItemCheck'));
          setIsSubmitting(false);
          return;
        }
        
        // Используем сервис для создания обмена
        try {
          const data = await tradeService.createTrade(simplifiedTradeData);
          console.log('Детальный ответ сервера:', data);
          
          if (!data) {
            throw new Error(t('exchange.failCreateTrade'));
          }
          
          // Обновляем список трейдов только если создание прошло успешно
          await fetchExchangeOffers();
          
          // Сбрасываем состояние и закрываем модальные окна
          setShowExchangeModal(false);
          setSelectedMyItem(null);
          setSelectedPlayerItem(null);
          setSelectedPlayer(null);
          setShowPlayerSelect(false);
        } catch (fetchError) {
          console.error("Ошибка запроса:", fetchError);
          alert(fetchError.message || t('exchange.failServerCreateTrade'));
        }
      } catch (error) {
        console.error("Общая ошибка при создании обмена:", error);
        
        let errorMessage = t('exchange.failCreateExchange');
        errorMessage += t('exchange.failCreateExchangeSuggestion');
        
        alert(errorMessage);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  // Если открыт инвентарь, показываем его вместо основного интерфейса
  if (showMyInventory) {
    return (
      <Inventory
        selectionMode={true}
        onClose={handleCloseInventory}
        title={t('exchange.myInventory')}
        onSelectItem={item => setSelectedMyItem(item)}
        onConfirmSelection={() => { setShowMyInventory(false); setShowExchangeModal(true); }}
      />
    );
  }

  if (showPlayerInventory) {
    return (
      <Inventory
        selectionMode={true}
        onClose={handleCloseInventory}
        title={selectedPlayer?.name || t('exchange.playerInventory')}
        userId={selectedPlayer.id}
        onSelectItem={item => setSelectedPlayerItem(item)}
        onConfirmSelection={() => { setShowPlayerInventory(false); setShowExchangeModal(true); }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#eaeaea] flex flex-col items-center pt-10 relative pb-[100px]">
      <ExchangeHeader 
        showPlayerSelect={showPlayerSelect}
        isToggled={isToggled}
        handleToggleExchange={handleToggleExchange}
        handleBackButton={handleBackButton}
        searchText={searchText}
        handlePlayerSearch={handlePlayerSearch}
      />

      {showPlayerSelect ? (
        <PlayerSelect
          searchText={searchText}
          handlePlayerSelect={handlePlayerSelect}
        />
      ) : (
        <>
          <ExchangeOffersList
            userId={user.id}
            exchangeOffers={exchangeOffers}
            receivedOffers={receivedOffers}
            isToggled={isToggled}
            handleCancelOffer={handleCancelOffer}
            handleAcceptOffer={handleAcceptOffer}
            handleRejectOffer={handleRejectOffer}
          />

          {isToggled && (
            <button 
              className="bg-white text-[#505050] font-bold w-[250px] py-3 px-4 rounded-full shadow-md text-[16px] flex items-center justify-center absolute bottom-[115px] left-1/2 transform -translate-x-1/2"
              onClick={handleExchangeClick}
            >
              <img src="/icons/trade.svg" alt="Trade Icon" className="w-[24px] h-[24px] mr-2" />
              {t('exchange.sendOffer')}
            </button>
          )}
        </>
      )}

      {showExchangeModal && (
        <ExchangeModal
          selectedMyItem={selectedMyItem}
          selectedPlayerItem={selectedPlayerItem}
          handleOpenMyInventory={handleOpenMyInventory}
          handleOpenPlayerInventory={handleOpenPlayerInventory}
          handleSubmitExchange={handleSubmitExchange}
          handleCloseModal={handleCloseModal}
          isSubmitting={isSubmitting}
        />
      )}

      {showWarningModal && (
        <WarningModal 
          onClose={handleCloseWarningModal}
          onForceDisable={async () => {
            await updateTradeStatus(false);
            setShowWarningModal(false);
          }}
        />
      )}
    </div>
  );
};

export default Exchange;
