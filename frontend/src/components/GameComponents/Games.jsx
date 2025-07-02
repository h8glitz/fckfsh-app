import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import { getGameCooldowns, startMiniGame } from "../../services/api";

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
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();
  const [gameCooldowns, setGameCooldowns] = useState({});
  const [loading, setLoading] = useState(true);
  
  // Загрузка данных о кулдаунах с сервера
  const fetchCooldowns = async () => {
    try {
      setLoading(true);
      const response = await getGameCooldowns();
      
      const cooldowns = {};
      games.forEach(game => {
        const gameData = response.data[game.gameKey];
        
        if (gameData && !gameData.canPlay) {
          const remainingTime = Math.ceil(gameData.remainingTimeInMs / (1000 * 60));
          cooldowns[game.id] = {
            canPlay: false,
            remainingHours: Math.floor(remainingTime / 60),
            remainingMinutes: remainingTime % 60
          };
        } else {
          cooldowns[game.id] = { canPlay: true };
        }
      });
      
      setGameCooldowns(cooldowns);
    } catch (error) {
      console.error("Ошибка при получении кулдаунов:", error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (token) {
      fetchCooldowns();
      
      // Обновление таймера каждую минуту
      const interval = setInterval(() => {
        const updatedCooldowns = { ...gameCooldowns };
        let needRefresh = false;
        
        games.forEach(game => {
          const cooldown = updatedCooldowns[game.id];
          if (cooldown && !cooldown.canPlay) {
            const totalMinutes = cooldown.remainingHours * 60 + cooldown.remainingMinutes - 1;
            
            if (totalMinutes <= 0) {
              updatedCooldowns[game.id] = { canPlay: true };
              needRefresh = true;
            } else {
              updatedCooldowns[game.id] = {
                canPlay: false,
                remainingHours: Math.floor(totalMinutes / 60),
                remainingMinutes: totalMinutes % 60
              };
            }
          }
        });
        
        if (needRefresh) {
          fetchCooldowns();
        } else {
          setGameCooldowns(updatedCooldowns);
        }
      }, 60000);
      
      return () => clearInterval(interval);
    }
  }, [token]);

  // Обновляем кулдауны при возврате на страницу (например, после завершения игры)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && token) {
        console.log('Страница стала видимой, обновляем кулдауны');
        fetchCooldowns();
      }
    };

    const handleFocus = () => {
      if (token) {
        console.log('Окно получило фокус, обновляем кулдауны');
        fetchCooldowns();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [token]);
  
  const handlePlayGame = async (game) => {
    if (!gameCooldowns[game.id]?.canPlay) {
      return; // Игра на кулдауне
    }
    
    try {
      console.log(`Запускаем игру с ID=${game.id}, name=${game.name}`);
      
      // Отправляем запрос на сервер для начала игры
      // Важно: убедимся, что передаем целочисленный gameId, а не строку
      const gameId = parseInt(game.id, 10);
      await startMiniGame(gameId);
      
      // НЕ обновляем статус кулдаунов здесь - это будет сделано после завершения игры
      console.log("Игра разрешена к запуску, переходим к игре");
      
      // Переходим на игру
      if (game.route) {
        navigate(game.route);
      } else {
        console.log(`Запуск игры: ${game.name}`);
      }
    } catch (error) {
      console.error("Ошибка при запуске игры:", error);
      
      if (error.response && error.response.status === 403) {
        // Если игра на кулдауне, обновляем данные
        fetchCooldowns();
        
        // Можно показать пользователю сообщение о кулдауне
        if (error.response.data && error.response.data.remainingTimeInMs) {
          const remainingMinutes = Math.ceil(error.response.data.remainingTimeInMs / (1000 * 60));
          const hours = Math.floor(remainingMinutes / 60);
          const minutes = remainingMinutes % 60;
          
          alert(`Игра на кулдауне. Доступна через: ${hours > 0 ? `${hours}ч ` : ''}${minutes}м`);
        } else {
          alert("Игра на кулдауне. Попробуйте позже.");
        }
      } else {
        // Прочие ошибки
        alert("Ошибка при запуске игры. Пожалуйста, попробуйте еще раз.");
      }
    }
  };

  const formatTimeRemaining = (hours, minutes) => {
    if (hours > 0) {
      return `${hours}ч ${minutes}м`;
    }
    return `${minutes}м`;
  };

  return (
    <div className="min-h-screen bg-[#e2e2e2] relative">
      <div className="w-full min-h-screen pt-5 px-5 pb-28 flex flex-col">
        <h1 className="text-[28px] font-gill-bold text-center mb-5 pt-[50px]">Мини-игры</h1>
        {loading ? (
          <div className="text-center mt-10">Загрузка...</div>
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
                      Играть!
                    </button>
                  ) : (
                    <div className="w-full bg-[#a0a0a0] text-white font-bold text-sm py-2 px-3 rounded-2xl text-center">
                      Доступно через: {formatTimeRemaining(
                        gameCooldowns[game.id]?.remainingHours || 0,
                        gameCooldowns[game.id]?.remainingMinutes || 0
                      )}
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
