import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { translateShowDescription } from '@/utils/showUtils';
import type { Show } from '../model/types';

interface ShowCardProps {
  show: Show;
  onStartShow?: (showId: number) => void;
}

/**
 * ShowCard component - displays a single show with styling from legacy ShowList
 * Visual design taken from original components/ShowComponents/ShowList.jsx
 */
export const ShowCard: React.FC<ShowCardProps> = ({ show, onStartShow }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleStartShow = () => {
    if (onStartShow) {
      onStartShow(show.id);
    }
  };

  const handleContinue = () => {
    if (show.currentParticipation) {
      navigate(`/show-stage/${show.currentParticipation.id}`);
    }
  };

  const formatCooldown = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} ${t('show.minutes')}`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}${t('show.hoursShort')}${remainingMinutes}${t('show.minutesShort')}`;
  };

  const isActive = show.isActive && show.currentParticipation;
  const canStart = show.canParticipate && !isActive;

  return (
    <div className="w-[92%] max-w-[300px] mb-md">
      <img src={show.backgroundImage} alt={show.brand} className="w-full rounded-t-2xl -mb-lg" />
      <div className="bg-white rounded-b-2xl overflow-hidden shadow-small px-md pt-xl pb-md">
        <div className="flex justify-between items-center text-lg font-bold text-neutral-900">
          <span className="leading-tight">{show.brand}</span>
          <img src={show.brandIcon} alt="logo" className="h-[16px]" />
        </div>
        <p className="text-sm font-semibold text-neutral-700 my-xs">
          {translateShowDescription(show.description, t)}
        </p>

        <div className="flex flex-col items-center text-sm text-neutral-700 gap-sm my-sm">
          <div className="flex items-center gap-sm w-[80%]">
            <img
              src={show.isUnlocked ? '/shows/unlock.svg' : '/shows/lock.svg'}
              alt="icon"
              className="h-[24px]"
            />
            <span>
              {show.isUnlocked
                ? `${t('show.reward')}: ${show.rewardCoins} глэмов`
                : `${t('show.requiredLevel')} ${show.requiredLevel}`}
            </span>
          </div>

          {isActive && show.currentParticipation && (
            <div className="flex items-center gap-sm w-[80%]">
              <img src="/shows/game_clock.svg" alt="active" className="h-[24px]" />
              <span>
                {t('show.activeParticipation')} (этап {show.currentParticipation.currentStage})
              </span>
            </div>
          )}

          {!show.canParticipate && show.cooldownRemaining && show.cooldownRemaining > 0 && (
            <div className="flex items-center gap-sm w-[80%]">
              <img src="/shows/clock.svg" alt="cooldown" className="h-[24px]" />
              <span>
                {t('show.cooldown')}: {formatCooldown(show.cooldownRemaining)}
              </span>
            </div>
          )}
        </div>

        {isActive ? (
          <button
            onClick={handleContinue}
            className="bg-brand-success text-white font-bold py-sm w-1/2 rounded-md mx-auto block text-sm"
          >
            {t('show.continue')}
          </button>
        ) : canStart ? (
          <button
            onClick={handleStartShow}
            className="bg-neutral-700 text-white font-bold py-sm w-1/2 rounded-md mx-auto block text-sm"
          >
            {t('show.participate')}
          </button>
        ) : (
          <button
            disabled
            className="bg-neutral-400 text-white font-bold py-sm w-1/2 rounded-md mx-auto block text-sm opacity-70 cursor-not-allowed"
          >
            {!show.isUnlocked ? t('show.locked') : t('show.unavailable')}
          </button>
        )}
      </div>
    </div>
  );
};
