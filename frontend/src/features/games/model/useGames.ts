import { useCallback, useEffect, useState } from 'react';
import { getGameCooldowns, startMiniGame } from '@/services/api';
import { gameModel } from '@/entities/game';
import type { GameType } from '@/entities/game';
import { FEATURE_GAMES } from '../config/gameConstants';
import type { FeatureGame, GamesState } from './gameTypes';

const createInitialState = (): GamesState => ({
  games: FEATURE_GAMES.map(game => ({ ...game })),
  cooldowns: {} as Record<GameType, number>,
  isLoading: false,
  error: null,
  selectedGame: null,
});

export const useGames = () => {
  const [state, setState] = useState<GamesState>(() => {
    gameModel.initGames(
      FEATURE_GAMES.map(({ apiId: _apiId, apiKey: _apiKey, route: _route, isAvailable: _available, nextAvailableAt: _next, ...game }) => game)
    );
    return createInitialState();
  });

  const loadCooldowns = useCallback(async () => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      const response = await getGameCooldowns();
      const payload = response?.data ?? {};

      setState(prev => {
        const updatedCooldowns: Record<GameType, number> = {};

        const updatedGames = prev.games.map(game => {
          const apiData = payload?.[game.apiKey];
          if (!apiData) {
            return { ...game, isAvailable: true, nextAvailableAt: undefined };
          }

          if (apiData.canPlay) {
            return { ...game, isAvailable: true, nextAvailableAt: undefined };
          }

          const seconds = Math.max(0, Math.ceil((apiData.remainingTimeInMs ?? 0) / 1000));
          if (seconds > 0) {
            updatedCooldowns[game.id] = seconds;
          }

          return {
            ...game,
            isAvailable: seconds <= 0,
            nextAvailableAt: seconds > 0 ? new Date(Date.now() + seconds * 1000).toISOString() : undefined,
          };
        });

        return {
          ...prev,
          games: updatedGames,
          cooldowns: updatedCooldowns,
          isLoading: false,
        };
      });
    } catch (error) {
      console.error('Не удалось получить статусы мини-игр', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось загрузить статусы мини-игр',
      }));
    }
  }, []);

  const startGame = useCallback(
    async (gameType: GameType): Promise<boolean> => {
      const targetGame = state.games.find(game => game.id === gameType);
      if (!targetGame) {
        console.warn('Игра не найдена:', gameType);
        return false;
      }

      if (!targetGame.isAvailable) {
        return false;
      }

      setState(prev => ({ ...prev, isLoading: true, error: null }));

      try {
        await startMiniGame(targetGame.apiId);
        setState(prev => ({
          ...prev,
          isLoading: false,
          selectedGame: gameType,
        }));
        await loadCooldowns();
        return true;
      } catch (error: any) {
        console.error('Не удалось запустить мини-игру', error);
        const remainingMs = error?.response?.data?.remainingTimeInMs;
        const message = error?.response?.data?.message || 'Не удалось запустить игру';

        setState(prev => {
          const nextState: GamesState = {
            ...prev,
            isLoading: false,
            error: message,
          };

          if (typeof remainingMs === 'number') {
            const seconds = Math.max(0, Math.ceil(remainingMs / 1000));
            const updatedCooldowns: Record<GameType, number> = {
              ...prev.cooldowns,
              [gameType]: seconds,
            };

            const updatedGames = prev.games.map(game => (
              game.id === gameType
                ? {
                    ...game,
                    isAvailable: false,
                    nextAvailableAt: seconds > 0 ? new Date(Date.now() + seconds * 1000).toISOString() : undefined,
                  }
                : game
            ));

            nextState.cooldowns = updatedCooldowns;
            nextState.games = updatedGames;
          }

          return nextState;
        });
        
        return false;
      }
    },
    [loadCooldowns, state.games]
  );

  const selectGame = useCallback((gameType: GameType | null) => {
    setState(prev => ({ ...prev, selectedGame: gameType }));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setState(prev => {
        if (!Object.keys(prev.cooldowns).length) {
          return prev;
        }

        const updatedCooldowns: Record<GameType, number> = {};

        const entries = Object.entries(prev.cooldowns) as Array<[GameType, number]>;

        for (const [gameType, totalSeconds] of entries) {
          if (totalSeconds > 1) {
            updatedCooldowns[gameType] = totalSeconds - 1;
          }
        }

        const updatedGames: FeatureGame[] = prev.games.map(game => {
          const wasTracked = prev.cooldowns[game.id] !== undefined;
          const remaining = updatedCooldowns[game.id];

          if (remaining !== undefined) {
            return {
              ...game,
              isAvailable: false,
              nextAvailableAt: new Date(Date.now() + remaining * 1000).toISOString(),
            };
          }

          if (wasTracked) {
            return { ...game, isAvailable: true, nextAvailableAt: undefined };
          }

          return game;
        });

        return {
          ...prev,
          games: updatedGames,
          cooldowns: updatedCooldowns,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    loadCooldowns();
  }, [loadCooldowns]);

  return {
    ...state,
    startGame,
    selectGame,
    refresh: loadCooldowns,
  };
};
