import React, { useState, useEffect, useRef, useCallback } from "react";
import { authService, userService } from "../../services/api";
import { useTranslation } from "../../utils/i18n";

const PlayerSelect = ({ searchText, handlePlayerSelect }) => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const { t } = useTranslation();
  const observer = useRef();

  const lastPlayerElementRef = useCallback(node => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        loadMoreFriends();
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore]);

  const loadFriends = async (currentOffset) => {
    try {
      const data = await authService.getFriends({ limit: 20, offset: currentOffset });
      const formattedPlayers = (data.friends || []).map(player => ({
        id: player.id,
        name: player.username,
        avatar: player.avatar || "/icons/avatar.svg",
        status: player.isReferral ? t('playerSelect.referralStatus') : t('playerSelect.userStatus')
      }));
      
      setPlayers(prev => currentOffset === 0 ? formattedPlayers : [...prev, ...formattedPlayers]);
      setHasMore(data.total > (currentOffset + (data.friends || []).length));
      setOffset(currentOffset + (data.friends || []).length);
    } catch (err) {
      console.error("Ошибка при загрузке друзей:", err);
      setError("Не удалось загрузить друзей");
    }
  };

  const searchPlayers = async () => {
    try {
      const data = await userService.searchUsers(searchText);
      const formattedPlayers = data.map(player => ({
        id: player.id,
        name: player.username,
        avatar: player.avatar || "/icons/avatar.svg",
        status: t('playerSelect.userStatus')
      }));
      setPlayers(formattedPlayers);
      setHasMore(false); // Поиск не поддерживает пагинацию
    } catch (err) {
      console.error("Ошибка при поиске игроков:", err);
      setError("Не удалось найти игроков");
    }
  };

  useEffect(() => {
    setPlayers([]);
    setOffset(0);
    setHasMore(true);
    setLoading(true);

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
        <p className="text-center">{t('playerSelect.loading')}</p>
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
          <p>{t('playerSelect.instruction')}</p>
        </div>
      )}
      
      <div className="w-full h-[calc(100vh-250px)] overflow-y-auto">
        {searchText.length === 0 && (
          <h3 className="text-center text-[24px] font-bold text-black mb-4">
            {t('playerSelect.friendsTitle')}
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
                onClick={() => handlePlayerSelect(player)}
              >
                <div className="w-[40px] h-[40px] rounded-full bg-gray-300 overflow-hidden mr-3">
                  <img src={player.avatar} alt={player.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-bold">{player.name}</p>
                  <p className="text-sm text-gray-500">{player.status}</p>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center text-gray-500">
            {searchText.length > 0
              ? t('playerSelect.noFriendsQuery')
              : t('playerSelect.noFriends')}
          </p>
        )}
        {loadingMore && <p className="text-center">{t('playerSelect.loadingMore')}</p>}
      </div>
    </div>
  );
};

export default PlayerSelect;