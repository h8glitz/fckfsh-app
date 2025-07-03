import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import { getGameCooldowns, startMiniGame } from "../../services/api";
import { useTranslation } from "../../utils/i18n";

const games = [
  { 
    id: 1, 
    name: "Typer", 
    image: "icons/Tapper.svg", 
    route: "/typer",
    cooldown: 4, // часов
    maxReward: 100,
    gameKey: "typer"
  },
  { 
    id: 2, 
    name: "Маджонг", 
    image: "icons/MatchGame.svg", 
    route: "/match",
    cooldown: 2, // часов
    maxReward: 50,
    gameKey: "match"
  },
  { 
    id: 3, 
    name: "GemFever", 
    image: "icons/gemfever.svg", 
    route: "/gemfever",
    cooldown: 6, // часов
    maxReward: 75,
    gameKey: "gemFever"
  },
];

const Games = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [gameCooldowns, setGameCooldowns] = useState({});
  const [error, setError] = useState(null);
  
  useEffect(() => {
    const fetchCooldowns = async () => {
      if (!isAuthenticated) return;
      
      try {
        setLoading(true);
        const cooldowns = await getGameCooldowns();
        
        // Преобразуем данные в удобный формат
        const formattedCooldowns = {};
        games.forEach(game => {
          const gameCooldown = cooldowns.find(cd => cd.gameKey === game.gameKey);
          
          if (gameCooldown) {
            formattedCooldowns[game.id] = {
              canPlay: gameCooldown.canPlay,
              remainingHours: gameCooldown.remainingHours,
              remainingMinutes: gameCooldown.remainingMinutes
            };
          } else {
            formattedCooldowns[game.id] = { canPlay: true, remainingHours: 0, remainingMinutes: 0 };
          }
        });
        
        setGameCooldowns(formattedCooldowns);
      } catch (error) {
        console.error("Ошибка при получении кулдаунов игр:", error);
        setError("Не удалось загрузить информацию о доступности игр");
      } finally {
        setLoading(false);
      }
    };

    fetchCooldowns();
  }, [isAuthenticated]);

  const formatTimeRemaining = (hours, minutes) => {
    if (hours > 0) {
      return `${hours}ч ${minutes}м`;
    }
    return `${minutes}м`;
  };

  const handlePlayGame = async (game) => {
    try {
      // Проверяем, можно ли играть
      if (!gameCooldowns[game.id]?.canPlay) {
        return;
      }
      
      // Отправляем запрос на начало игры
      await startMiniGame(game.gameKey);
      
      // Перенаправляем на страницу игры
      navigate(game.route);
    } catch (error) {
      console.error("Ошибка при запуске игры:", error);
      setError("Не удалось запустить игру");
    }
  };

  return (
    <div className="min-h-screen bg-[#e2e2e2] relative">
      <div className="w-full min-h-screen pt-5 px-5 pb-28 flex flex-col">
        <h1 className="text-[28px] font-gill-bold text-center mb-5 pt-[50px]">{t("games.miniGames.title")}</h1>
        {loading ? (
          <div className="text-center mt-10">{t("games.miniGames.loading")}</div>
        ) : (
          <div className="grid grid-cols-2 gap-6">
            {games.map((game) => (
              <div
                key={game.id}
                className="relative rounded-2xl shadow-md w-[160px] h-[150px] overflow-hidden bg-gray-200"
              >
                <img
                  src={game.image}
                  alt={game.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 left-0 right-0">
                  {gameCooldowns[game.id]?.canPlay ? (
                    <button 
                      onClick={() => handlePlayGame(game)}
                      className="w-full bg-[#6a6a6a] hover:bg-[#555] text-white font-bold text-lg py-2 px-3 rounded-2xl"
                    >
                      {t("games.miniGames.play")}
                    </button>
                  ) : (
                    <div className="w-full bg-[#a0a0a0] text-white font-bold text-sm py-2 px-3 rounded-2xl text-center">
                      {t("games.miniGames.cooldown", {
                        time: formatTimeRemaining(
                          gameCooldowns[game.id]?.remainingHours || 0,
                          gameCooldowns[game.id]?.remainingMinutes || 0
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Games;
