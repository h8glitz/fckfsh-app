// Hook for exchange listings and management (T025)
import { useState, useCallback, useEffect } from 'react';
import { exchangeApi } from '../api/exchangeApi';
import { useAuth } from '@/features/auth';
import { useSocket } from '@/shared/lib/socket/useSocket';
import { ExchangeState, ExchangeItem, CreateOfferData } from './types';

export const useExchange = () => {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();
  const [state, setState] = useState<ExchangeState>({
    myItems: [],
    availableItems: [],
    selectedMyItems: [],
    selectedRequestedItems: [],
    activeOffers: [],
    incomingOffers: [],
    isLoading: false,
    error: null,
    activeTab: 'create',
    searchTerm: '',
    selectedUser: null,
  });

  // Загрузка моих предметов
  const loadMyItems = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));
      // TODO: Интеграция с API
      // const items = await tradeService.getMyItems();
      // setState(prev => ({ ...prev, myItems: items }));
    } catch (error) {
      console.error('Ошибка загрузки предметов:', error);
      setState((prev) => ({
        ...prev,
        error: 'Не удалось загрузить предметы',
        isLoading: false,
      }));
    }
  }, []);

  // Загрузка доступных предметов другого пользователя
  const loadAvailableItems = useCallback(
    async (userId?: number) => {
      if (!userId && !state.selectedUser) return;

      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));
        // TODO: Интеграция с API
        // const items = await tradeService.getUserItems(userId || state.selectedUser!.id);
        // setState(prev => ({ ...prev, availableItems: items }));
      } catch (error) {
        console.error('Ошибка загрузки предметов пользователя:', error);
        setState((prev) => ({
          ...prev,
          error: 'Не удалось загрузить предметы пользователя',
          isLoading: false,
        }));
      }
    },
    [state.selectedUser]
  );

  // Загрузка предложений обмена
  const loadOffers = useCallback(
    async (silent = false) => {
      if (!user?.id) {
        return;
      }

      try {
        // Не показываем индикатор загрузки при фоновом обновлении
        if (!silent) {
          setState((prev) => ({ ...prev, isLoading: true, error: null }));
        }

        const [active, incoming] = await Promise.all([
          exchangeApi.getSentTrades(user.id),
          exchangeApi.getReceivedTrades(user.id),
        ]);

        // Обновляем только если данные изменились
        setState((prev) => {
          const hasChanges =
            JSON.stringify(prev.activeOffers) !== JSON.stringify(active) ||
            JSON.stringify(prev.incomingOffers) !== JSON.stringify(incoming);

          return {
            ...prev,
            activeOffers: active || [],
            incomingOffers: incoming || [],
            isLoading: false,
          };
        });
      } catch (error) {
        if (!silent) {
          console.error('Ошибка загрузки предложений:', error);
          setState((prev) => ({
            ...prev,
            error: 'Не удалось загрузить предложения',
            isLoading: false,
          }));
        }
      }
    },
    [user?.id]
  );

  // Создание предложения обмена
  const createOffer = useCallback(
    async (data: CreateOfferData) => {
      try {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        const result = await exchangeApi.createListing(data);

        // Очищаем выбранные предметы
        setState((prev) => ({
          ...prev,
          selectedMyItems: [],
          selectedRequestedItems: [],
          isLoading: false,
        }));

        // Перезагружаем предложения
        await loadOffers();

        // Переключаемся на вкладку активных предложений
        setState((prev) => ({ ...prev, activeTab: 'active' }));

        return result;
      } catch (error) {
        console.error('Ошибка создания предложения:', error);
        setState((prev) => ({
          ...prev,
          error: 'Не удалось создать предложение',
          isLoading: false,
        }));
        // Пробрасываем ошибку наверх для обработки в UI
        throw error;
      }
    },
    [loadOffers]
  );

  // Принятие предложения
  const acceptOffer = useCallback(
    async (offerId: number) => {
      try {
        await exchangeApi.acceptOffer(offerId);
        await loadOffers();
      } catch (error) {
        console.error('Ошибка принятия предложения:', error);
        setState((prev) => ({
          ...prev,
          error: 'Не удалось принять предложение',
        }));
      }
    },
    [loadOffers]
  );

  // Отклонение предложения
  const rejectOffer = useCallback(
    async (offerId: number) => {
      try {
        await exchangeApi.rejectOffer(offerId);
        await loadOffers();
      } catch (error) {
        console.error('Ошибка отклонения предложения:', error);
        setState((prev) => ({
          ...prev,
          error: 'Не удалось отклонить предложение',
        }));
      }
    },
    [loadOffers]
  );

  // Отмена предложения
  const cancelOffer = useCallback(
    async (offerId: number) => {
      try {
        await exchangeApi.cancelListing(offerId);
        await loadOffers();
      } catch (error) {
        console.error('Ошибка отмены предложения:', error);
        setState((prev) => ({
          ...prev,
          error: 'Не удалось отменить предложение',
        }));
      }
    },
    [loadOffers]
  );

  // Выбор моего предмета
  const selectMyItem = useCallback((item: ExchangeItem) => {
    setState((prev) => {
      const isSelected = prev.selectedMyItems.some((i) => i.id === item.id);
      return {
        ...prev,
        selectedMyItems: isSelected
          ? prev.selectedMyItems.filter((i) => i.id !== item.id)
          : [...prev.selectedMyItems, item],
      };
    });
  }, []);

  // Выбор запрашиваемого предмета
  const selectRequestedItem = useCallback((item: ExchangeItem) => {
    setState((prev) => {
      const isSelected = prev.selectedRequestedItems.some((i) => i.id === item.id);
      return {
        ...prev,
        selectedRequestedItems: isSelected
          ? prev.selectedRequestedItems.filter((i) => i.id !== item.id)
          : [...prev.selectedRequestedItems, item],
      };
    });
  }, []);

  // Установка активной вкладки
  const setActiveTab = useCallback((tab: 'create' | 'active' | 'incoming') => {
    setState((prev) => ({ ...prev, activeTab: tab }));
  }, []);

  // Установка поискового запроса
  const setSearchTerm = useCallback((term: string) => {
    setState((prev) => ({ ...prev, searchTerm: term }));
  }, []);

  // Выбор пользователя
  const selectUser = useCallback((user: { id: number; name: string } | null) => {
    setState((prev) => ({
      ...prev,
      selectedUser: user,
      selectedRequestedItems: [],
      availableItems: [],
    }));
  }, []);

  // Загрузка при монтировании
  useEffect(() => {
    if (!user?.id) return;

    // Первоначальная загрузка
    loadMyItems();
    loadOffers(false); // С индикатором загрузки
  }, [user?.id, loadOffers, loadMyItems]);

  // WebSocket подписка на события обменов (real-time обновления)
  useEffect(() => {
    if (!socket || !isConnected) {
      return;
    }

    // Новое входящее предложение (для получателя)
    const handleNewTrade = () => {
      loadOffers(true);
    };

    // Созданное предложение (для отправителя)
    const handleCreatedTrade = () => {
      loadOffers(true);
    };

    // Обновление статуса предложения (принято/отклонено/отменено)
    const handleUpdatedTrade = () => {
      loadOffers(true);
    };

    socket.on('trade:new', handleNewTrade);
    socket.on('trade:created', handleCreatedTrade);
    socket.on('trade:updated', handleUpdatedTrade);

    return () => {
      socket.off('trade:new', handleNewTrade);
      socket.off('trade:created', handleCreatedTrade);
      socket.off('trade:updated', handleUpdatedTrade);
    };
  }, [socket, isConnected, loadOffers]);

  // Загрузка предметов выбранного пользователя
  useEffect(() => {
    if (state.selectedUser) {
      loadAvailableItems(state.selectedUser.id);
    }
  }, [state.selectedUser, loadAvailableItems]);

  return {
    ...state,

    // Actions
    loadMyItems,
    loadAvailableItems,
    loadOffers,
    createOffer,
    acceptOffer,
    rejectOffer,
    cancelOffer,
    selectMyItem,
    selectRequestedItem,
    setActiveTab,
    setSearchTerm,
    selectUser,
  };
};
