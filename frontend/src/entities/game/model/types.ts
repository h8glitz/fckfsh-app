export type GameType = 'match' | 'typer' | 'gamfever';

export interface Game {
  id: GameType;
  name: string;
  description: string;
  icon: string;
  minReward: number;
  maxReward: number;
  cooldownSeconds: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: 'puzzle' | 'speed' | 'memory' | 'skill';
}

export interface GameResult {
  gameId: GameType;
  score: number;
  reward: number;
  timePlayed: number;
  completedAt: string;
  achievements?: string[];
}

export interface GameStats {
  gameId: GameType;
  totalPlayed: number;
  highScore: number;
  totalEarned: number;
  averageScore: number;
  lastPlayed?: string;
  rank?: number;
}

export interface GameSession {
  id: string;
  gameId: GameType;
  userId: number;
  startedAt: string;
  endedAt?: string;
  score: number;
  status: 'playing' | 'completed' | 'abandoned';
}