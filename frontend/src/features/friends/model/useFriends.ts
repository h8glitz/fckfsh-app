import { useState, useEffect, useCallback } from 'react';
import { authApi } from '@/shared/api';
import { friendModel, Friend, FriendOnlineStatus } from '@/entities/friend';
import { useAuth } from '@/features/auth';

interface UseFriendsParams {
  limit?: number;
  offset?: number;
  search?: string;
}

interface UseFriendsResult {
  friends: Friend[];
  totalFriends: number;
  loading: boolean;
  error: string | null;
  refreshFriends: () => Promise<void>;
  searchFriends: (query: string) => void;
}

export const useFriends = (params: UseFriendsParams = {}): UseFriendsResult => {
  const { user } = useAuth();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [totalFriends, setTotalFriends] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState(params.search || '');

  const loadFriends = useCallback(
    async (forceRefresh = false) => {
      if (!user) return;

      try {
        setLoading(true);
        setError(null);

        // TODO: Когда будет готов API, заменить на реальный вызов
        // const response = await authApi.getFriends({
        //   limit: params.limit || 10,
        //   offset: params.offset || 0,
        //   search: searchTerm,
        // });

        // Временные моковые данные
        const mockFriends: Friend[] = [
          {
            id: 1,
            userId: user.id,
            friendId: 101,
            friendName: 'Александр',
            friendUsername: 'alex_dev',
            friendAvatar: '/icons/avatar.svg',
            friendLevel: 15,
            onlineStatus: FriendOnlineStatus.ONLINE,
            lastOnline: new Date().toISOString(),
            mutualFriendsCount: 3,
            createdAt: new Date().toISOString(),
          },
          {
            id: 2,
            userId: user.id,
            friendId: 102,
            friendName: 'Мария',
            friendUsername: 'maria_design',
            friendAvatar: '/icons/avatar.svg',
            friendLevel: 23,
            onlineStatus: FriendOnlineStatus.OFFLINE,
            lastOnline: new Date(Date.now() - 3600000).toISOString(),
            mutualFriendsCount: 5,
            createdAt: new Date().toISOString(),
          },
        ];

        // Фильтрация по поиску
        const filteredFriends = searchTerm
          ? mockFriends.filter(
              (friend) =>
                friend.friendName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                friend.friendUsername?.toLowerCase().includes(searchTerm.toLowerCase())
            )
          : mockFriends;

        setFriends(filteredFriends);
        setTotalFriends(filteredFriends.length);
        friendModel.initFriends(filteredFriends);
      } catch (err) {
        console.error('Ошибка при загрузке друзей:', err);
        setError('Не удалось загрузить список друзей');
      } finally {
        setLoading(false);
      }
    },
    [user, params.limit, params.offset, searchTerm]
  );

  // Загрузка друзей при монтировании и изменении параметров
  useEffect(() => {
    loadFriends();
  }, [loadFriends]);

  // Функция обновления
  const refreshFriends = useCallback(async () => {
    await loadFriends(true);
  }, [loadFriends]);

  // Функция поиска
  const searchFriends = useCallback((query: string) => {
    setSearchTerm(query);
  }, []);

  return {
    friends,
    totalFriends,
    loading,
    error,
    refreshFriends,
    searchFriends,
  };
};
