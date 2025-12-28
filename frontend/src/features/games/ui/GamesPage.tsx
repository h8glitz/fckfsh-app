import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { getGameCooldowns, startMiniGame } from '@/services/api';
import { useTranslation } from '@/utils/i18n';
import { useSettings } from '@/features/app-settings';

const games = [
  {
    id: 1,
    name: 'Typer',
    image: 'icons/Tapper.svg',
    route: '/typer',
    cooldown: 4, // hours
    maxReward: 30,
    gameKey: 'typer',
  },
  {
    id: 2,
    name: 'Match',
    image: 'icons/MatchGame.svg',
    route: '/match',
    cooldown: 2, // hours
    maxReward: 20,
    gameKey: 'match',
  },
  {
    id: 3,
    name: 'GemFever',
    image: 'icons/gemfever.svg',
    route: '/gemfever',
    cooldown: 6, // hours
    maxReward: 25,
    gameKey: 'gemFever',
  },
];

export const GamesPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();
  const [gameCooldowns, setGameCooldowns] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const { t } = useTranslation();
  const { language } = useSettings();

  // Показываем кнопку "назад" Telegram для возврата в меню
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    // Добавляем запись в историю, чтобы Telegram показал "Назад" вместо "Закрыть"
    if (window.history.length <= 1) {
      window.history.pushState({ page: 'menu' }, '', '/');
      window.history.pushState({ page: 'games' }, '', '/games');
    }

    const handleBack = () => navigate('/');

    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, [navigate]);

  const fetchCooldowns = async () => {
    try {
      setLoading(true);
      const response = await getGameCooldowns();

      const cooldowns: any = {};
      games.forEach((game) => {
        const gameData = response.data[game.gameKey];

        if (gameData && !gameData.canPlay) {
          const remainingTime = Math.ceil(gameData.remainingTimeInMs / (1000 * 60));
          cooldowns[game.id] = {
            canPlay: false,
            remainingHours: Math.floor(remainingTime / 60),
            remainingMinutes: remainingTime % 60,
          };
        } else {
          cooldowns[game.id] = { canPlay: true };
        }
      });

      setGameCooldowns(cooldowns);
    } catch (error) {
      console.error('Error getting cooldowns:', error);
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

        games.forEach((game) => {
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
                remainingMinutes: totalMinutes % 60,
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



  // Update cooldowns when returning to the page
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

  const handlePlayGame = async (game: any) => {
    if (!gameCooldowns[game.id]?.canPlay) {
      return; // Game is on cooldown
    }

    try {
      console.log(`Starting game with ID=${game.id}, name=${game.name}`);

      const gameId = parseInt(game.id, 10);
      await startMiniGame(gameId);

      console.log('Game allowed to start, navigating to game');

      if (game.route) {
        navigate(game.route);
      } else {
        console.log(`Launching game: ${game.name}`);
      }
    } catch (error: any) {
      console.error('Error launching game:', error);

      if (error.response && error.response.status === 403) {
        fetchCooldowns();

        if (error.response.data && error.response.data.remainingTimeInMs) {
          const remainingMinutes = Math.ceil(error.response.data.remainingTimeInMs / (1000 * 60));
          const hours = Math.floor(remainingMinutes / 60);
          const minutes = remainingMinutes % 60;

          alert(`Game is on cooldown. Available in: ${hours > 0 ? `${hours}h ` : ''}${minutes}m`);
        } else {
          alert('Game is on cooldown. Try again later.');
        }
      } else {
        alert('Error launching game. Please try again.');
      }
    }
  };

  const formatTimeRemaining = (hours: number, minutes: number) => {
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
    <div className="min-h-screen bg-ui-page-bg relative">
      <div className="w-full min-h-screen pt-5 px-5 pb-28 flex flex-col items-center">
        <h1 className="text-[28px] font-gill-bold text-center mb-5 pt-[50px]">{t('miniGames')}</h1>
        {loading ? (
          <div className="text-center mt-10">
            {language === 'ru' ? 'Загрузка...' : 'Loading...'}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 max-w-[400px] w-full mx-auto">
            {games.map((game) => (
              <div
                key={game.id}
                className="relative rounded-2xl shadow-md aspect-[160/150] w-full overflow-hidden bg-bg-hover"
              >
                <img src={game.image} alt={game.name} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0">
                  {gameCooldowns[game.id]?.canPlay ? (
                    <button
                      onClick={() => handlePlayGame(game)}
                      className="w-full bg-ui-modal-header hover:bg-ui-button-secondary text-text-inverse font-bold text-lg py-2 px-3 rounded-2xl"
                    >
                      {t('play')}
                    </button>
                  ) : (
                    <div className="w-full bg-ui-button-secondary text-text-inverse font-bold text-sm py-2 px-3 rounded-2xl text-center">
                      {language === 'ru' ? 'Доступно через:' : 'Available in:'}{' '}
                      {formatTimeRemaining(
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
