import React from 'react';
import type { GameType } from '@/entities/game';
import { GameCard } from '@/entities/game';
import { useTranslation } from '@/utils/i18n';
import type { FeatureGame } from '../model/gameTypes';

export interface GamesProps {
  games: FeatureGame[];
  cooldowns: Record<GameType, number>;
  isLoading: boolean;
  error: string | null;
  onPlay: (game: FeatureGame) => void;
}

const formatCooldown = (seconds: number): string => {
  if (!seconds || seconds <= 0) {
    return '00:00';
  }
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const Games: React.FC<GamesProps> = ({ games, cooldowns, isLoading, error, onPlay }) => {
  const { t } = useTranslation('games');

  if (isLoading) {
    return <div className="flex items-center justify-center py-10 text-lg">{t('loading')}</div>;
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-10 text-lg text-semantic-error">{error}</div>
    );
  }

  if (!games.length) {
    return (
      <div className="flex items-center justify-center py-10 text-lg text-text-hint">
        {t('no_games_available')}
      </div>
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {games.map((game) => {
        const cooldownSeconds = cooldowns[game.id] ?? 0;
        const disabled = !game.isAvailable || isLoading;

        return (
          <div key={game.id} className="flex flex-col gap-3">
            <GameCard
              game={game}
              isAvailable={game.isAvailable}
              cooldownSeconds={cooldownSeconds}
              onClick={() => (!disabled ? onPlay(game) : undefined)}
            />
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPlay(game)}
              className="w-full rounded-xl bg-ui-modal-header py-2 px-4 text-text-inverse font-semibold transition-colors hover:bg-ui-button-secondary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {game.isAvailable ? t('play') : `⏳ ${formatCooldown(cooldownSeconds)}`}
            </button>
          </div>
        );
      })}
    </div>
  );
};
