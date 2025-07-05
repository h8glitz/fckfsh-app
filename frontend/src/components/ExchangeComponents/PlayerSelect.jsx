import React, { useState, useEffect } from "react";
import { authService } from "../../services/api";
import { useTranslation } from "../../utils/i18n";

const PlayerSelect = ({ searchText, handlePlayerSelect }) => {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchFriends = async () => {
      try {
        setLoading(true);
        const friendsData = await authService.getFriends();
        
        // Преобразуем данные в нужный формат
        const formattedFriends = friendsData.map(friend => ({
          id: friend.id,
          name: friend.username,
          avatar: friend.avatar || "/icons/avatar.svg",
          status: friend.isReferral ? "Реферал" : "Друг"
        }));
        
        setFriends(formattedFriends);
      } catch (err) {
        console.error("Ошибка при загрузке друзей:", err);
        setError("Не удалось загрузить список друзей");
      } finally {
        setLoading(false);
      }
    };

    fetchFriends();
  }, []);

  // Фильтруем друзей на основе текста поиска
  const displayedFriends = friends.filter(friend => 
    friend.name.toLowerCase().includes(searchText.toLowerCase())
  );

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
        <p className="text-center text-red-500">{t('playerSelect.error')}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[340px] mt-[50px] flex flex-col items-center pt-[50px]">
      {/* Инструкции по выбору - показываем только если нет поиска */}
      {searchText.length === 0 && (
        <div className="text-center text-[#696969] mb-6 px-4 mt-5">
          <p>{t('playerSelect.instruction')}</p>
        </div>
      )}
      
      {/* Список друзей */}
      <div className="w-full">
        {searchText.length === 0 && (
          <h3 className="text-center text-[24px] font-bold text-black mb-4">
            {t('playerSelect.friendsTitle')}
          </h3>
        )}
        {displayedFriends.length > 0 ? (
          displayedFriends.map((friend) => (
            <div 
              key={friend.id}
              className="bg-white rounded-full py-3 px-4 mb-4 flex items-center cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handlePlayerSelect(friend)}
            >
              <div className="w-[40px] h-[40px] rounded-full bg-gray-300 overflow-hidden mr-3">
                <img src={friend.avatar} alt={friend.name} className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="font-bold">{friend.name}</p>
                <p className="text-sm text-gray-500">{friend.status}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500">
            {searchText.length > 0 
              ? t('playerSelect.noFriendsQuery')
              : t('playerSelect.noFriends')}
          </p>
        )}
      </div>
    </div>
  );
};

export default PlayerSelect; 