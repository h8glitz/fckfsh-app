import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/features/auth';
import { UserGameStats } from './types';

interface UseGameStatsResult {
  stats: UserGameStats | null;
  loading: boolean;
  error: string | null;
  updateStats: (gameType: string, score: number, won: boolean) => Promise<void>;
  refreshStats: () => Promise<void>;
}

export const useGameStats = (): UseGameStatsResult => {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserGameStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // TODO: Заменить на реальный API вызов
      // const response = await gameApi.getUserStats(user.id);
      
      // Временные данные
      const mockStats: UserGameStats = {
        totalGamesPlayed: 42,
        totalWins: 28,
        winRate: 66.7,
        totalScore: 15420,
        totalEarned: 3840,
        favoriteGame: 'match',
        achievements: [],
        gameStats: [
          {
            gameId: 'match',
            totalPlayed: 15,
            highScore: 5000,
            totalEarned: 1200,
            averageScore: 3200,
            lastPlayed: new Date().toISOString(),
          },
          {
            gameId: 'typer',
            totalPlayed: 20,
            highScore: 3200,
            totalEarned: 1800,
            averageScore: 2100,
            lastPlayed: new Date().toISOString(),
          },
          {
            gameId: 'gamfever',
            totalPlayed: 7,
            highScore: 7300,
            totalEarned: 840,
            averageScore: 4500,
            lastPlayed: new Date().toISOString(),
          },
        ],
        lastPlayed: new Date().toISOString(),
      };

      setStats(mockStats);
    } catch (err) {
      console.error('Ошибка загрузки статистики:', err);
      setError('Не удалось загрузить статистику');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const updateStats = useCallback(async (gameType: string, score: number, won: boolean) => {
    if (!user || !stats) return;

    try {
      // TODO: Отправить результат на сервер
      // await gameApi.saveGameResult(user.id, gameType, score, won);

      // Обновляем локальную статистику
      const updatedStats = { ...stats };
      updatedStats.totalGamesPlayed++;
      updatedStats.totalScore += score;
      
      if (won) {
        updatedStats.totalWins++;
      }
      updatedStats.winRate = (updatedStats.totalWins / updatedStats.totalGamesPlayed) * 100;

      // Обновляем статистику конкретной игры
      const gameStatIndex = updatedStats.gameStats.findIndex(gs => gs.gameId === gameType);
      if (gameStatIndex >= 0) {
        const gameStat = updatedStats.gameStats[gameStatIndex];
        gameStat.totalPlayed++;
        if (score > gameStat.highScore) {
          gameStat.highScore = score;
        }
        gameStat.averageScore = Math.round(
          (gameStat.averageScore * (gameStat.totalPlayed - 1) + score) / gameStat.totalPlayed
        );
        gameStat.lastPlayed = new Date().toISOString();
      }

      updatedStats.lastPlayed = new Date().toISOString();
      setStats(updatedStats);
    } catch (err) {
      console.error('Ошибка обновления статистики:', err);
      setError('Не удалось сохранить результат');
    }
  }, [user, stats]);

  const refreshStats = useCallback(async () => {
    await loadStats();
  }, [loadStats]);

  return {
    stats,
    loading,
    error,
    updateStats,
    refreshStats,
  };
};