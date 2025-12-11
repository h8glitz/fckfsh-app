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

  console.log('📸 [ShowCard] Rendering show:', {
    id: show.id,
    brand: show.brand,
    backgroundImage: show.backgroundImage,
    brandIcon: show.brandIcon,
  });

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
    <div className="w-full max-w-[300px] mx-auto">
      {/* Background Image with Overlay */}
      <div className="relative w-full h-[80px] rounded-t-2xl overflow-hidden">
        <img 
          src={show.backgroundImage} 
          alt={show.brand} 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      </div>

      {/* Content Card - Adaptive Theme */}
      <div className="bg-white dark:bg-neutral-900 rounded-b-2xl shadow-medium p-md">
        {/* Header with Brand Name */}
        <div className="mb-xs">
          <h3 className="text-lg font-bold leading-tight text-black dark:text-white">
            {show.brand}
          </h3>
        </div>

        {/* Description - увеличенный шрифт в 1.3 раза */}
        <p className="mb-md leading-relaxed text-[#464646] dark:text-neutral-300" style={{ fontSize: 'calc(0.75rem * 1.3)' }}>
          {translateShowDescription(show.description, t)}
        </p>

        {/* Locked State - по центру */}
        {!show.isUnlocked && (
          <div className="flex items-center justify-center gap-sm py-sm">
            <div className="w-[21px] h-[21px] flex-shrink-0">
              <img
                src="/icons/shows/lock.svg"
                alt="locked"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-sm text-[#404040] dark:text-neutral-300">
              {show.id === 1 || show.id === 2
                ? 'В следующем обновлении'
                : `Разблокируется на уровне ${show.requiredLevel}`}
            </span>
          </div>
        )}

        {/* Unlocked State - информация и кнопка */}
        {show.isUnlocked && (
          <>
            {/* Info Section */}
            <div className="flex flex-col gap-xs mb-md">
              {/* Reward */}
              <div className="flex items-center gap-xs">
                <div className="w-[20px] h-[20px] flex-shrink-0">
                  <img
                    src="/icons/shows/unlock.svg"
                    alt="reward"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-xs text-[#404040] dark:text-neutral-300">
                  Требования: Уровень {show.requiredLevel}
                </span>
              </div>

              {/* Entry Cost / Reward */}
              <div className="flex items-center gap-xs">
                <div className="w-[20px] h-[20px] flex-shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                    <circle cx="12" cy="12" r="10" fill="#FFD700" />
                    <text x="12" y="16" fontSize="12" fontWeight="bold" fill="#000" textAnchor="middle">₲</text>
                  </svg>
                </div>
                <span className="text-xs text-[#404040] dark:text-neutral-300">
                  За вход: {show.rewardCoins}
                </span>
              </div>

              {/* Active Participation */}
              {isActive && show.currentParticipation && (
                <div className="flex items-center gap-xs">
                  <div className="w-[20px] h-[20px] flex-shrink-0">
                    <img 
                      src="/icons/shows/game_clock.svg" 
                      alt="active" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-xs text-[#404040] dark:text-neutral-300">
                    {t('show.activeParticipation')} (этап {show.currentParticipation.currentStage})
                  </span>
                </div>
              )}

              {/* Cooldown */}
              {!show.canParticipate && show.cooldownRemaining && show.cooldownRemaining > 0 && (
                <div className="flex items-center gap-xs">
                  <div className="w-[20px] h-[20px] flex-shrink-0">
                    <img 
                      src="/icons/shows/clock.svg" 
                      alt="cooldown" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-xs text-[#404040] dark:text-neutral-300">
                    {t('show.cooldown')}: {formatCooldown(show.cooldownRemaining)}
                  </span>
                </div>
              )}
            </div>

            {/* Action Button */}
            <div className="flex justify-center">
              {isActive ? (
                <button
                  onClick={handleContinue}
                  className="bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold py-sm px-lg rounded-xl text-sm w-full hover:opacity-90 transition-opacity"
                >
                  {t('show.continue')}
                </button>
              ) : canStart ? (
                <button
                  onClick={handleStartShow}
                  className="bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold py-sm px-lg rounded-xl text-sm w-full hover:opacity-90 transition-opacity"
                >
                  Участвовать
                </button>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
