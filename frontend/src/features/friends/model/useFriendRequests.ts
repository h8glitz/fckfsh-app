import { useState, useEffect, useCallback } from 'react';
import { friendModel, FriendRequest } from '@/entities/friend';
import { useAuth } from '@/features/auth';

interface UseFriendRequestsResult {
  incomingRequests: FriendRequest[];
  outgoingRequests: FriendRequest[];
  loading: boolean;
  error: string | null;
  acceptRequest: (requestId: number) => Promise<void>;
  rejectRequest: (requestId: number) => Promise<void>;
  cancelRequest: (requestId: number) => Promise<void>;
  sendRequest: (userId: number, message?: string) => Promise<void>;
}

export const useFriendRequests = (): UseFriendRequestsResult => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Загрузка заявок
  const loadRequests = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // TODO: Загрузка с API когда будут готовы эндпоинты
      // const requests = await authApi.getFriendRequests();
      // friendModel.initFriendRequests(requests);
    } catch (err) {
      console.error('Ошибка при загрузке заявок:', err);
      setError('Не удалось загрузить заявки в друзья');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  // Принять заявку
  const acceptRequest = useCallback(
    async (requestId: number) => {
      try {
        setLoading(true);
        // TODO: Вызов API
        // await authApi.acceptFriendRequest(requestId);
        friendModel.updateRequestStatus(requestId, 'accepted');
        await loadRequests();
      } catch (err) {
        console.error('Ошибка при принятии заявки:', err);
        setError('Не удалось принять заявку');
      } finally {
        setLoading(false);
      }
    },
    [loadRequests]
  );

  // Отклонить заявку
  const rejectRequest = useCallback(
    async (requestId: number) => {
      try {
        setLoading(true);
        // TODO: Вызов API
        // await authApi.rejectFriendRequest(requestId);
        friendModel.updateRequestStatus(requestId, 'declined');
        await loadRequests();
      } catch (err) {
        console.error('Ошибка при отклонении заявки:', err);
        setError('Не удалось отклонить заявку');
      } finally {
        setLoading(false);
      }
    },
    [loadRequests]
  );

  // Отменить отправленную заявку
  const cancelRequest = useCallback(
    async (requestId: number) => {
      try {
        setLoading(true);
        // TODO: Вызов API
        // await authApi.cancelFriendRequest(requestId);
        friendModel.updateRequestStatus(requestId, 'cancelled');
        await loadRequests();
      } catch (err) {
        console.error('Ошибка при отмене заявки:', err);
        setError('Не удалось отменить заявку');
      } finally {
        setLoading(false);
      }
    },
    [loadRequests]
  );

  // Отправить заявку в друзья
  const sendRequest = useCallback(
    async (userId: number, message?: string) => {
      try {
        setLoading(true);
        // TODO: Вызов API
        // await authApi.sendFriendRequest(userId, message);
        await loadRequests();
      } catch (err) {
        console.error('Ошибка при отправке заявки:', err);
        setError('Не удалось отправить заявку');
      } finally {
        setLoading(false);
      }
    },
    [loadRequests]
  );

  return {
    incomingRequests: friendModel.getIncomingRequests(user?.id || 0),
    outgoingRequests: friendModel.getOutgoingRequests(user?.id || 0),
    loading,
    error,
    acceptRequest,
    rejectRequest,
    cancelRequest,
    sendRequest,
  };
};
