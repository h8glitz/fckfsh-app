/**
 * Общие типы для игровых компонентов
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

// Типы для Match игры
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

// Типы для Typer игры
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

// Типы для GemFever игры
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

// Общие пропсы для игровых компонентов
export interface GameProps {
  onGameEnd?: (result: GameResult) => void;
  onBack?: () => void;
}

// Типы для GameResultModal
export interface GameResultModalProps {
  isOpen: boolean;
  score: number;
  glamReward: number;
  title?: string;
  onClose?: () => void;
}