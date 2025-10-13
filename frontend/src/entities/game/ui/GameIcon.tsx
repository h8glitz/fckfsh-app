import React from 'react';
import { GameType } from '../model/types';

interface GameIconProps {
  gameType: GameType;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

const iconMap: Record<GameType, string> = {
  match: '/icons/games/match.svg',
  typer: '/icons/games/typer.svg',
  gamfever: '/icons/games/gamfever.svg',
};

const sizeMap = {
  small: 'w-6 h-6',
  medium: 'w-10 h-10',
  large: 'w-16 h-16',
};

export const GameIcon: React.FC<GameIconProps> = ({
  gameType,
  size = 'medium',
  className = '',
}) => {
  return (
    <img
      src={iconMap[gameType] || '/icons/games/default.svg'}
      alt={gameType}
      className={`${sizeMap[size]} ${className}`}
    />
  );
};