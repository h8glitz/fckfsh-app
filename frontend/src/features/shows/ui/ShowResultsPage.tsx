import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import type { ShowResult } from '../model/types';

/**
 * ShowResultsPage - Show completion summary with rewards
 * Visual design from legacy ShowResults.jsx
 */
export const ShowResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const result = location.state as ShowResult | undefined;

  if (!result?.showData) {
    navigate('/shows');
    return null;
  }

  const { showData, stagesCompleted, totalStages, rewards } = result;
  const starsEarned = stagesCompleted || 0;
  const maxStars = totalStages || 5;

  return (
    <div className="bg-ui-page-bg min-h-screen w-full">
      <div className="relative bg-neutral-200 w-full mx-auto rounded-b-2xl shadow-medium pb-md pt-0">
        {/* Header with background image and brand info */}
        <div className="relative h-[200px]">
          <img
            src={showData.backgroundImage}
            alt="Header"
            className="w-full h-full object-cover rounded-t-2xl"
          />
          <div className="absolute inset-0 bg-bg-primary bg-opacity-30 rounded-t-2xl"></div>
        </div>

        <div className="flex items-center justify-between px-lg pt-md pb-sm bg-neutral-200 rounded-b-2xl -mt-xl z-10 relative">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 leading-tight">{showData.brand}</h1>
            <p className="text-base font-semibold text-neutral-700 mt-xs">{showData.description}</p>
          </div>
          <img src={showData.brandIcon} alt="logo" className="h-[48px] w-[48px]" />
        </div>

        {/* Results */}
        <div className="mt-lg px-lg">
          <div className="bg-bg-surface p-lg rounded-2xl text-center">
            <h2 className="text-2xl font-bold text-neutral-900 mb-lg">{t('show.results')}:</h2>

            {/* Stars */}
            <div className="flex justify-center items-center mb-lg gap-sm">
              {Array.from({ length: maxStars }, (_, i) => (
                <div key={i} className="text-4xl">
                  {i < starsEarned ? '★' : '☆'}
                </div>
              ))}
            </div>

            <p className="text-lg text-neutral-700 mb-xl">
              {t('show.congratulations')}! {t('show.completedAllStages')} {starsEarned}/{maxStars}{' '}
              {t('show.stars')}!
            </p>

            {/* Rewards */}
            <div className="mb-xl">
              <h3 className="text-xl font-bold text-neutral-900 mb-md">{t('show.rewards')}:</h3>
              <div className="flex flex-col gap-sm text-left">
                {rewards?.experience && (
                  <div className="flex items-center">
                    <span className="text-lg">
                      • {rewards.experience} {t('show.experiencePoints')}
                    </span>
                  </div>
                )}
                {rewards?.glams && (
                  <div className="flex items-center">
                    <span className="text-lg">• {rewards.glams} 💰</span>
                  </div>
                )}
                {rewards?.items && rewards.items.length > 0 && (
                  <div className="flex items-center">
                    <span className="text-lg">
                      • {rewards.items.length} {t('show.randomItems')}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Return Button */}
            <button
              onClick={() => navigate('/shows')}
              className="w-full px-lg py-md bg-neutral-700 text-text-inverse rounded-2xl font-bold text-lg"
            >
              {t('show.returnToShows')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
