import { GameStats as SingleGameStats, GameType } from '@/entities/game';

export interface UserGameStats {
  totalGamesPlayed: number;
  totalWins: number;
  winRate: number;
  totalScore: number;
  totalEarned: number;
  favoriteGame?: GameType;
  achievements: Achievement[];
  gameStats: SingleGameStats[];
  lastPlayed?: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
}

export interface GameLeaderboard {
  gameId: GameType;
  entries: LeaderboardEntry[];
  updatedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  userName: string;
  userAvatar?: string;
  score: number;
  date: string;
}