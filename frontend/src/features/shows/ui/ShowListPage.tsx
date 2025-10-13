import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { useShows } from '../model/useShows';
import { showsApi } from '../api/showsApi';
import { ShowCard } from './ShowCard';

/**
 * ShowListPage - main shows listing page
 * Uses styling from legacy ShowList.jsx
 */
export const ShowListPage: React.FC = () => {
  const navigate = useNavigate();
  const { shows, loading, error } = useShows();
  const { t } = useTranslation();

  const handleStartShow = async (showId: number) => {
    try {
      const result = await showsApi.startShow(showId);
      if (result.participation) {
        navigate(`/show-stage/${result.participation.id}`);
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка при начале участия');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#e2e2e2] flex items-center justify-center">
        <div className="text-xl">{t('show.loading')}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#e2e2e2] flex items-center justify-center">
        <div className="text-xl text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e2e2e2] flex flex-col items-center pt-[20px]">
      <div className="w-full relative mb-4">
        <h1 className="text-[28px] font-gill-bold text-center pt-[50px]">
          {t('show.title')}
        </h1>
      </div>
      
      {shows.length === 0 ? (
        <div className="text-center text-gray-500 mt-8">{t('show.noShows')}</div>
      ) : (
        shows.map((show) => (
          <ShowCard
            key={show.id}
            show={show}
            onStartShow={handleStartShow}
          />
        ))
      )}
    </div>
  );
};