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
    <div className="bg-[#f5f5f5] min-h-screen w-full">
      <div className="relative bg-[#e2e2e2] w-full mx-auto rounded-b-3xl shadow-md pb-5 pt-0">
        {/* Header with background image and brand info */}
        <div className="relative" style={{ height: '200px' }}>
          <img
            src={showData.backgroundImage}
            alt="Header"
            className="w-full h-full object-cover rounded-t-3xl"
          />
          <div className="absolute inset-0 bg-black bg-opacity-30 rounded-t-3xl"></div>
        </div>
        
        <div className="flex items-center justify-between px-6 pt-4 pb-2 bg-[#e2e2e2] rounded-b-3xl -mt-8 z-10 relative">
          <div>
            <h1 className="text-2xl font-bold text-black leading-tight">{showData.brand}</h1>
            <p className="text-base font-semibold text-[#494949] mt-1">{showData.description}</p>
          </div>
          <img src={showData.brandIcon} alt="logo" className="h-12 w-12" />
        </div>

        {/* Results */}
        <div className="mt-6 px-6">
          <div className="bg-white p-6 rounded-3xl text-center">
            <h2 className="text-2xl font-bold text-[#222] mb-6">{t('show.results')}:</h2>
            
            {/* Stars */}
            <div className="flex justify-center items-center mb-6 space-x-2">
              {Array.from({ length: maxStars }, (_, i) => (
                <div key={i} className="text-4xl">
                  {i < starsEarned ? '★' : '☆'}
                </div>
              ))}
            </div>
            
            <p className="text-lg text-[#494949] mb-8">
              {t('show.congratulations')}! {t('show.completedAllStages')} {starsEarned}/{maxStars} {t('show.stars')}!
            </p>

            {/* Rewards */}
            <div className="mb-8">
              <h3 className="text-xl font-bold text-[#222] mb-4">{t('show.rewards')}:</h3>
              <div className="space-y-2 text-left">
                {rewards?.experience && (
                  <div className="flex items-center">
                    <span className="text-lg">• {rewards.experience} {t('show.experiencePoints')}</span>
                  </div>
                )}
                {rewards?.glams && (
                  <div className="flex items-center">
                    <span className="text-lg">• {rewards.glams} 💰</span>
                  </div>
                )}
                {rewards?.items && rewards.items.length > 0 && (
                  <div className="flex items-center">
                    <span className="text-lg">• {rewards.items.length} {t('show.randomItems')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Return Button */}
            <button
              onClick={() => navigate('/shows')}
              className="w-full px-6 py-4 bg-[#424242] text-white rounded-2xl font-bold text-lg"
            >
              {t('show.returnToShows')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

