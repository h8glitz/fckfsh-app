import React, { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";
import { getGameCooldowns, startMiniGame } from "../../services/api";
import { useTranslation } from "../../utils/i18n";
import { useSettings } from "../../context/SettingsContext";
import ModalWindow from "../../components/ModalWindows";

const games = [
  { 
    id: 1, 
    name: "Typer", 
    image: "icons/Tapper.svg", 
    route: "/typer",
    cooldown: 4, // hours
    maxReward: 100,
    gameKey: "typer"
  },
  { 
    id: 2, 
    name: "Match", 
    image: "icons/MatchGame.svg", 
    route: "/match",
    cooldown: 2, // hours
    maxReward: 50,
    gameKey: "match"
  },
  { 
    id: 3, 
    name: "GemFever", 
    image: "icons/gemfever.svg", 
    route: "/gemfever",
    cooldown: 6, // hours
    maxReward: 75,
    gameKey: "gemFever"
  },
];

const Games = () => {
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();
  const [gameCooldowns, setGameCooldowns] = useState({});
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();
  const { language } = useSettings();
  
  // Loading cooldown data from server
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
      console.error("Error getting cooldowns:", error);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (token) {
      fetchCooldowns();
      
      // Update timer every minute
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

  // Update cooldowns when returning to the page (for example, after completing a game)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && token) {
        console.log('Page became visible, updating cooldowns');
        fetchCooldowns();
      }
    };

    const handleFocus = () => {
      if (token) {
        console.log('Window got focus, updating cooldowns');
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
      return; // Game is on cooldown
    }
    
    try {
      console.log(`Starting game with ID=${game.id}, name=${game.name}`);
      
      // Send request to server to start the game
      // Important: make sure we pass integer gameId, not string
      const gameId = parseInt(game.id, 10);
      await startMiniGame(gameId);
      
      // We DON'T update cooldown status here - it will be done after game completion
      console.log("Game allowed to start, navigating to game");
      
      // Navigate to game
      if (game.route) {
        navigate(game.route);
      } else {
        console.log(`Launching game: ${game.name}`);
      }
    } catch (error) {
      console.error("Error launching game:", error);
      
      if (error.response && error.response.status === 403) {
        // If game is on cooldown, update data
        fetchCooldowns();
        
        // Can show cooldown message to user
        if (error.response.data && error.response.data.remainingTimeInMs) {
          const remainingMinutes = Math.ceil(error.response.data.remainingTimeInMs / (1000 * 60));
          const hours = Math.floor(remainingMinutes / 60);
          const minutes = remainingMinutes % 60;
          
          alert(`Game is on cooldown. Available in: ${hours > 0 ? `${hours}h ` : ''}${minutes}m`);
        } else {
          alert("Game is on cooldown. Try again later.");
        }
      } else {
        // Other errors
        alert("Error launching game. Please try again.");
      }
    }
  };

  const formatTimeRemaining = (hours, minutes) => {
    if (hours > 0) {
      if (language === 'ru') {
        return `${hours}ч ${minutes}м`;
      } else {
        return `${hours}h ${minutes}m`;
      }
    }
    
    if (language === 'ru') {
      return `${minutes}м`;
    } else {
      return `${minutes}m`;
    }
  };

  return (
    <div className="min-h-screen bg-[#e2e2e2] relative">
      <div className="w-full min-h-screen pt-5 px-5 pb-28 flex flex-col">
        <h1 className="text-[28px] font-gill-bold text-center mb-5 pt-[50px]">{t('miniGames')}</h1>
        {loading ? (
          <div className="text-center mt-10">{language === 'ru' ? "Загрузка..." : "Loading..."}</div>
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
                      {t('play')}
                    </button>
                  ) : (
                    <div className="w-full bg-[#a0a0a0] text-white font-bold text-sm py-2 px-3 rounded-2xl text-center">
                      {language === 'ru' ? "Доступно через:" : "Available in:"} {formatTimeRemaining(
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
