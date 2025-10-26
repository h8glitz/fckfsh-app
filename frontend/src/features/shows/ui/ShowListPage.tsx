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
      <div className="min-h-screen bg-neutral-200 flex items-center justify-center">
        <div className="text-xl">{t('show.loading')}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-200 flex items-center justify-center">
        <div className="text-xl text-brand-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-200 flex flex-col items-center pt-md">
      <div className="w-full relative mb-md">
        <h1 className="text-3xl font-gill-bold text-center pt-[52px]">{t('show.title')}</h1>
      </div>

      {shows.length === 0 ? (
        <div className="text-center text-neutral-500 mt-xl">{t('show.noShows')}</div>
      ) : (
        shows.map((show) => <ShowCard key={show.id} show={show} onStartShow={handleStartShow} />)
      )}
    </div>
  );
};
