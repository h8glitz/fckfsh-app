import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { translateShowDescription } from '@/utils/showUtils';
import type { Show } from '../model/types';

/**
 * StagesShowPage - Overview of show stages before starting
 * Visual design from legacy StagesShow.jsx
 * Note: This is a static overview page. In production, this could be replaced
 * with dynamic stage loading or removed if not needed.
 */
export const StagesShowPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const show = location.state?.show as Show | undefined;

  if (!show) {
    // Redirect to shows list if no show provided
    navigate('/shows');
    return null;
  }

  // Mock stages for demonstration (in production, these would come from show.ShowStages)
  const stages = show.ShowStages || Array.from({ length: show.totalStages }, (_, i) => ({
    id: i + 1,
    showId: show.id,
    stageNumber: i + 1,
    title: `Этап ${i + 1}`,
    hasCaptcha: i % 2 === 0,
    timeMinutes: show.stageTimeMinutes,
    createdAt: new Date().toISOString(),
  }));

  return (
    <div className="bg-[#f5f5f5] min-h-screen w-full">
      <div className="relative bg-[#e2e2e2] w-full mx-auto rounded-b-3xl shadow-md pb-5 pt-0">
        {/* Header with background image and brand info */}
        <div className="relative" style={{ height: '120px' }}>
          <img
            src={show.backgroundImage}
            alt="Header"
            className="w-full h-full object-cover"
          />
        </div>
        
        <div className="flex items-center justify-between px-6 pt-4 pb-2 bg-[#e2e2e2] rounded-b-3xl -mt-8 z-10 relative">
          <div>
            <h1 className="text-2xl font-bold text-black leading-tight">{show.brand}</h1>
            <p className="text-base font-semibold text-[#494949] mt-1">
              {translateShowDescription(show.description, t)}
            </p>
          </div>
          <img src={show.brandIcon} alt="logo" className="h-10 w-10" />
        </div>

        {/* Stages */}
        <div className="mt-2">
          {stages.map((stage, idx) => (
            <div
              key={idx}
              className={`w-[90%] mx-auto p-3 rounded-3xl my-3 flex flex-col items-start ${
                idx === 0 ? 'bg-white' : 'bg-[#cbcbcb]'
              }`}
            >
              <div className="ml-2 font-bold text-[#222] text-lg">{stage.title}</div>
              {idx === 0 ? (
                <>
                  <p className="text-base text-[#494949] font-bold mt-1 ml-2">
                    Готов к началу
                  </p>
                  <button
                    onClick={() => navigate('/shows')}
                    className="block bg-[#424242] text-white text-center font-bold text-base rounded-2xl w-fit mx-auto px-6 py-1 mt-2"
                  >
                    {t('play') || 'Начать'}
                  </button>
                </>
              ) : (
                <p className="text-base font-light text-black ml-2 mt-1">
                  Доступ будет открыт по завершению предыдущего этапа.
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
