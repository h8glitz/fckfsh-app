import { Game, GameType, GameResult, GameStats } from './types';

class GameModel {
  private games: Map<GameType, Game> = new Map();
  private stats: Map<GameType, GameStats> = new Map();

  // Инициализация игр
  initGames(games: Game[]): void {
    games.forEach(game => {
      this.games.set(game.id, game);
    });
  }

  // Получить игру по ID
  getGame(id: GameType): Game | undefined {
    return this.games.get(id);
  }

  // Получить все игры
  getAllGames(): Game[] {
    return Array.from(this.games.values());
  }

  // Получить игры по категории
  getGamesByCategory(category: string): Game[] {
    return Array.from(this.games.values())
      .filter(game => game.category === category);
  }

  // Обновить статистику игры
  updateStats(gameId: GameType, result: GameResult): void {
    const currentStats = this.stats.get(gameId) || {
      gameId,
      totalPlayed: 0,
      highScore: 0,
      totalEarned: 0,
      averageScore: 0,
    };

    const newTotalPlayed = currentStats.totalPlayed + 1;
    const newTotalEarned = currentStats.totalEarned + result.reward;
    const newAverageScore = 
      (currentStats.averageScore * currentStats.totalPlayed + result.score) / newTotalPlayed;

    this.stats.set(gameId, {
      ...currentStats,
      totalPlayed: newTotalPlayed,
      highScore: Math.max(currentStats.highScore, result.score),
      totalEarned: newTotalEarned,
      averageScore: newAverageScore,
      lastPlayed: result.completedAt,
    });
  }

  // Получить статистику игры
  getStats(gameId: GameType): GameStats | undefined {
    return this.stats.get(gameId);
  }

  // Получить всю статистику
  getAllStats(): GameStats[] {
    return Array.from(this.stats.values());
  }

  // Рассчитать общую статистику
  getTotalStats(): {
    totalGamesPlayed: number;
    totalRewardsEarned: number;
    favoriteGame?: GameType;
  } {
    const allStats = this.getAllStats();
    
    const totalGamesPlayed = allStats.reduce(
      (sum, stat) => sum + stat.totalPlayed, 0
    );
    
    const totalRewardsEarned = allStats.reduce(
      (sum, stat) => sum + stat.totalEarned, 0
    );
    
    const favoriteGame = allStats.length > 0
      ? allStats.reduce((prev, curr) => 
          curr.totalPlayed > prev.totalPlayed ? curr : prev
        ).gameId
      : undefined;

    return {
      totalGamesPlayed,
      totalRewardsEarned,
      favoriteGame,
    };
  }
}

export const gameModel = new GameModel();