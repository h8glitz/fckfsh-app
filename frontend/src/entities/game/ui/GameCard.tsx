import React from 'react';
import { Game } from '../model/types';

interface GameCardProps {
  game: Game;
  isAvailable?: boolean;
  cooldownSeconds?: number;
  onClick?: () => void;
  className?: string;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  isAvailable = true,
  cooldownSeconds = 0,
  onClick,
  className = '',
}) => {
  const formatCooldown = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div
      onClick={isAvailable ? onClick : undefined}
      className={`
        relative overflow-hidden rounded-lg bg-bg-surface shadow-md transition-all
        ${isAvailable ? 'cursor-pointer hover:shadow-lg' : 'cursor-not-allowed opacity-60'}
        ${className}
      `}
    >
      <div className="p-4">
        <div className="flex items-center mb-3">
          <img src={game.icon} alt={game.name} className="w-12 h-12 mr-3" />
          <div>
            <h3 className="font-bold text-lg">{game.name}</h3>
            <span className="text-sm text-text-hint">{game.category}</span>
          </div>
        </div>

        <p className="text-sm text-text-subtle mb-3">{game.description}</p>

        <div className="flex justify-between items-center">
          <div className="text-sm">
            <span className="text-text-hint">Награда: </span>
            <span className="font-semibold text-semantic-success">
              {game.minReward}-{game.maxReward} 💎
            </span>
          </div>

          {!isAvailable && cooldownSeconds > 0 && (
            <div className="text-sm text-semantic-error">{formatCooldown(cooldownSeconds)}</div>
          )}
        </div>
      </div>

      {!isAvailable && (
        <div className="absolute inset-0 bg-bg-primary bg-opacity-40 flex items-center justify-center">
          <div className="text-text-inverse text-center">
            <div className="text-2xl font-bold">{formatCooldown(cooldownSeconds)}</div>
            <div className="text-sm">до следующей игры</div>
          </div>
        </div>
      )}
    </div>
  );
};
