import type { Game as BaseGame, GameStats as SingleGameStats, GameType } from '@/entities/game';

/**
 * Внутренние идентификаторы мини-игр
 */
export enum GameId {
  TYPER = 1,
  MATCH = 2,
  GEM_FEVER = 3,
}

export interface GameResult {
  gameId: GameId;
  score: number;
  glamReward: number;
  isWon?: boolean;
  levelsCompleted?: number;
}

export interface GameState {
  isPlaying: boolean;
  isPaused: boolean;
  isGameOver: boolean;
  score: number;
  timeLeft?: number;
  level?: number;
}

// Структуры для Match игры
export interface MatchTile {
  id: number;
  x: number;
  y: number;
  z: number;
  symbol: number;
  visible: boolean;
  isLocked?: boolean;
  width?: number;
  height?: number;
  left?: number;
  top?: number;
  zIndex?: number;
}

export interface MatchGameState extends GameState {
  level: number;
  coins: number;
  slot: number[];
  layout: MatchTile[];
  levelsCompleted: number;
  isGameWon: boolean;
}

// Структуры для Typer игры
export interface TyperObject {
  id: number;
  type: 'coin' | 'bomb' | 'freeze';
  x: number;
  duration: number;
  delay: number;
}

export interface TyperGameState extends GameState {
  objects: TyperObject[];
  isFrozen: boolean;
  timeLeft: number;
}

// Структуры для GemFever игры
export interface GemConfig {
  id: number;
  size: number;
  score: number;
  nextType: number | null;
  src: string;
  name: string;
}

export interface Gem {
  id: number | string;
  type: number;
  x: number;
  y: number;
}

export interface GemFeverGameState extends GameState {
  currentGem: Gem | null;
  nextGems: number[];
  gems: Gem[];
  isGameWon: boolean;
  discoveredGemTypes: number[];
}

// Общие пропсы для мини-игр
export interface MiniGameProps {
  onGameEnd?: (result: GameResult) => void;
  onBack?: () => void;
}

// Пропсы модалки результатов
export interface GameResultModalProps {
  isOpen: boolean;
  score: number;
  glamReward: number;
  title?: string;
  onClose?: () => void;
}

export interface GameConfig {
  ICON_COUNT: number;
  MAX_SLOT: number;
  STACK_OFFSET: number;
  LEVELS_TO_GENERATE: number;
  INITIAL_TILES: number;
}

export const GAME_CONFIG: GameConfig = {
  ICON_COUNT: 10,
  MAX_SLOT: 6,
  STACK_OFFSET: 10,
  LEVELS_TO_GENERATE: 11,
  INITIAL_TILES: 12,
};

// Пользовательская статистика по играм
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  userName: string;
  userAvatar?: string;
  score: number;
  date: string;
}

export interface GameLeaderboard {
  gameId: GameType;
  entries: LeaderboardEntry[];
  updatedAt: string;
}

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

/**
 * Расширенная модель игры для UI-слоя
 */
export interface FeatureGame extends BaseGame {
  apiId: GameId;
  apiKey: 'match' | 'typer' | 'gemFever';
  route: string;
  isAvailable: boolean;
  nextAvailableAt?: string;
}

export interface GamesState {
  games: FeatureGame[];
  cooldowns: Record<GameType, number>;
  isLoading: boolean;
  error: string | null;
  selectedGame: GameType | null;
}
