export interface Tile {
  id: number;
  x: number;
  y: number;
  z: number;
  symbol: number;
  visible: boolean;
  isLocked?: boolean;
  width: number;
  height: number;
  left: number;
  top: number;
  zIndex: number;
}

export interface TilePosition {
  x: number;
  y: number;
  z: number;
}

export interface MatchGameState {
  level: number;
  score: number;
  coins: number;
  slot: number[];
  layout: Tile[];
  isGameOver: boolean;
  glamReward: number;
  isRewardClaimed: boolean;
  levelsCompleted: number;
  modal: 'win' | 'lose' | null;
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