import { useState, useCallback, useEffect } from 'react';
import { getGameCooldowns, startMiniGame } from '@/services/api';
import { GameState, GameType, Game } from './types';

const GAMES_CONFIG: Game[] = [
  {
    id: 'match',
    name: 'Найди пару',
    description: 'Найди все парные карточки',
    icon: '/icons/games/match.svg',
    reward: 10,
    cooldown: 300, // 5 минут
    isAvailable: true,
  },
  {
    id: 'typer',
    name: 'Быстрый набор',
    description: 'Набирай слова как можно быстрее',
    icon: '/icons/games/typer.svg',
    reward: 15,
    cooldown: 600, // 10 минут
    isAvailable: true,
  },
  {
    id: 'gamfever',
    name: 'Игровая лихорадка',
    description: 'Набери максимум очков',
    icon: '/icons/games/gamfever.svg',
    reward: 20,
    cooldown: 900, // 15 минут
    isAvailable: true,
  },
];

export const useGames = () => {
  const [state, setState] = useState<GameState>({
    games: GAMES_CONFIG,
    cooldowns: {} as Record<GameType, number>,
    isLoading: false,
    error: null,
    selectedGame: null,
  });

  // Загрузка кулдаунов
  const loadCooldowns = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const cooldowns = await getGameCooldowns();
      
      // Обновляем доступность игр на основе кулдаунов
      const updatedGames = GAMES_CONFIG.map(game => ({
        ...game,
        isAvailable: !cooldowns[game.id] || cooldowns[game.id] <= 0,
        nextAvailableAt: cooldowns[game.id] > 0 
          ? new Date(Date.now() + cooldowns[game.id] * 1000).toISOString()
          : undefined,
      }));
      
      setState(prev => ({
        ...prev,
        games: updatedGames,
        cooldowns,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Ошибка загрузки кулдаунов:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось загрузить информацию об играх',
      }));
    }
  }, []);

  // Запуск игры
  const startGame = useCallback(async (gameType: GameType) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      const result = await startMiniGame(gameType);
      
      if (result.success) {
        setState(prev => ({
          ...prev,
          selectedGame: gameType,
          isLoading: false,
        }));
        
        // Обновляем кулдауны после запуска
        await loadCooldowns();
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: result.message || 'Не удалось запустить игру',
        }));
      }
    } catch (error) {
      console.error('Ошибка запуска игры:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Произошла ошибка при запуске игры',
      }));
    }
  }, [loadCooldowns]);

  // Выбор игры
  const selectGame = useCallback((gameType: GameType | null) => {
    setState(prev => ({ ...prev, selectedGame: gameType }));
  }, []);

  // Обновление кулдаунов каждую секунду
  useEffect(() => {
    const interval = setInterval(() => {
      setState(prev => {
        const newCooldowns = { ...prev.cooldowns };
        let hasChanges = false;
        
        Object.keys(newCooldowns).forEach((key) => {
          const gameType = key as GameType;
          if (newCooldowns[gameType] > 0) {
            newCooldowns[gameType] -= 1;
            hasChanges = true;
          }
        });
        
        if (hasChanges) {
          // Обновляем доступность игр
          const updatedGames = prev.games.map(game => ({
            ...game,
            isAvailable: !newCooldowns[game.id] || newCooldowns[game.id] <= 0,
            nextAvailableAt: newCooldowns[game.id] > 0 
              ? new Date(Date.now() + newCooldowns[game.id] * 1000).toISOString()
              : undefined,
          }));
          
          return {
            ...prev,
            cooldowns: newCooldowns,
            games: updatedGames,
          };
        }
        
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Загрузка при монтировании
  useEffect(() => {
    loadCooldowns();
  }, [loadCooldowns]);

  return {
    ...state,
    
    // Actions
    startGame,
    selectGame,
    refresh: loadCooldowns,
  };
};