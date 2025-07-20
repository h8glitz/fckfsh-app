import React, { useState, useEffect } from "react";
import { authService, userService } from "../../services/api"; // Добавлен userService
import { useTranslation } from "../../utils/i18n";

const PlayerSelect = ({ searchText, handlePlayerSelect }) => {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchData = async () => { // Изменено название функции
      try {
        setLoading(true);
        let data;
        if (searchText) {
          // Если есть текст поиска, ищем среди всех игроков
          data = await userService.searchUsers(searchText);
        } else {
          // Если текст поиска пуст, показываем друзей
          data = await authService.getFriends();
        }
        
        // Преобразуем данные в нужный формат
        let playersToFormat = [];
        if (searchText) {
          // Если есть текст поиска, data уже является массивом пользователей
          playersToFormat = data;
        } else {
          // Если текст поиска пуст, data - это объект с полем 'friends'
          playersToFormat = data.friends || [];
        }

        const formattedPlayers = playersToFormat.map(player => ({
          id: player.id,
          name: player.username,
          avatar: player.avatar || "/icons/avatar.svg",
          status: player.isReferral ? t('playerSelect.referralStatus') : t('playerSelect.userStatus')
        }));
        
        setPlayers(formattedPlayers);
      } catch (err) {
        console.error("Ошибка при загрузке или поиске игроков:", err);
        setError("Не удалось загрузить или найти игроков");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchText]); // Зависимость от searchText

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
      {/* Инструкции по выбору - показываем только если нет поиска */}
      {searchText.length === 0 && (
        <div className="text-center text-[#696969] mb-6 px-4 mt-5">
          <p>{t('playerSelect.instruction')}</p>
        </div>
      )}
      
      {/* Список игроков */}
      <div className="w-full">
        {/* Заголовок "Друзья" показываем только если нет поиска */}
        {searchText.length === 0 && (
          <h3 className="text-center text-[24px] font-bold text-black mb-4">
            {t('playerSelect.friendsTitle')}
          </h3>
        )}
        {players.length > 0 ? (
          players.map((player) => (
            <div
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