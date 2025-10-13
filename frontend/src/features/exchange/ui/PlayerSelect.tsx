// Player selector component for exchange (T033)
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { authService, userService } from '@/services/api';
import { UserSearchResult } from '../model/types';

interface PlayerSelectProps {
  searchText: string;
  onPlayerSelect: (player: { id: number; name: string }) => void;
}

interface Player {
  id: number;
  name: string;
  avatar: string;
  status: string;
}

export const PlayerSelect: React.FC<PlayerSelectProps> = ({
  searchText,
  onPlayerSelect,
}) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const observer = useRef<IntersectionObserver | null>(null);

  const lastPlayerElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading || loadingMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMoreFriends();
        }
      });
      if (node) observer.current.observe(node);
    },
    [loading, loadingMore, hasMore]
  );

  const loadFriends = async (currentOffset: number) => {
    try {
      const data = await authService.getFriends({ limit: 20, offset: currentOffset });
      const formattedPlayers: Player[] = (data.friends || []).map((player: any) => ({
        id: player.id,
        name: player.username,
        avatar: player.avatar || '/icons/avatar.svg',
        status: player.isReferral ? 'Реферал' : 'Пользователь',
      }));

      setPlayers((prev) =>
        currentOffset === 0 ? formattedPlayers : [...prev, ...formattedPlayers]
      );
      setHasMore(data.total > currentOffset + (data.friends || []).length);
      setOffset(currentOffset + (data.friends || []).length);
    } catch (err) {
      console.error('Error loading friends:', err);
      setError('Не удалось загрузить друзей');
    }
  };

  const searchPlayers = async () => {
    try {
      const data = await userService.searchUsers(searchText);
      const formattedPlayers: Player[] = data.map((player: any) => ({
        id: player.id,
        name: player.username,
        avatar: player.avatar || '/icons/avatar.svg',
        status: 'Пользователь',
      }));
      setPlayers(formattedPlayers);
      setHasMore(false); // Search doesn't support pagination
    } catch (err) {
      console.error('Error searching players:', err);
      setError('Не удалось найти игроков');
    }
  };

  useEffect(() => {
    setPlayers([]);
    setOffset(0);
    setHasMore(true);
    setLoading(true);
    setError(null);

    const fetchData = async () => {
      if (searchText) {
        await searchPlayers();
      } else {
        await loadFriends(0);
      }
      setLoading(false);
    };

    const timeoutId = setTimeout(fetchData, 300);
    return () => clearTimeout(timeoutId);
  }, [searchText]);

  const loadMoreFriends = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    await loadFriends(offset);
    setLoadingMore(false);
  };

  if (loading) {
    return (
      <div className="w-full max-w-[340px] mt-[50px] flex flex-col items-center pt-[50px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mb-4"></div>
        <p className="text-center text-gray-600">Загрузка...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-[340px] mt-[50px] flex flex-col items-center pt-[50px]">
        <p className="text-center text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[340px] mt-[50px] flex flex-col items-center pt-[50px]">
      {searchText.length === 0 && (
        <div className="text-center text-[#696969] mb-6 px-4 mt-5">
          <p>Выберите игрока из списка друзей или найдите по имени</p>
        </div>
      )}

      <div className="w-full h-[calc(100vh-250px)] overflow-y-auto px-4">
        {searchText.length === 0 && (
          <h3 className="text-center text-[24px] font-bold text-black mb-4">
            Друзья
          </h3>
        )}
        {players.length > 0 ? (
          players.map((player, index) => {
            const isLastElement = players.length === index + 1;
            return (
              <div
                ref={isLastElement ? lastPlayerElementRef : null}
                key={player.id}
                className="bg-white rounded-full py-3 px-4 mb-4 flex items-center cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => onPlayerSelect({ id: player.id, name: player.name })}
              >
                <div className="w-[40px] h-[40px] rounded-full bg-gray-300 overflow-hidden mr-3 flex-shrink-0">
                  <img
                    src={player.avatar}
                    alt={player.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{player.name}</p>
                  <p className="text-sm text-gray-500">{player.status}</p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-gray-500">
            {searchText.length > 0
              ? 'Игроки не найдены'
              : 'У вас пока нет друзей'}
          </p>
        )}
        {loadingMore && (
          <div className="text-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
          </div>
        )}
      </div>
    </div>
  );
};

