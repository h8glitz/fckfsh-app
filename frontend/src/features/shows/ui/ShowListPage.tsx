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

  // Показываем кнопку "назад" Telegram для возврата в меню
  React.useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    // Добавляем запись в историю, чтобы Telegram показал "Назад" вместо "Закрыть"
    if (window.history.length <= 1) {
      window.history.pushState({ page: 'menu' }, '', '/');
      window.history.pushState({ page: 'showlist' }, '', '/showlist');
    }

    const handleBack = () => navigate('/');

    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, [navigate]);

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
      <div className="min-h-screen bg-ui-page-bg flex items-center justify-center">
        <div className="text-xl">{t('show.loading')}</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-ui-page-bg flex items-center justify-center">
        <div className="text-xl text-brand-error">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ui-page-bg pb-[100px] pt-[52px]">
      {/* Header - 63px height */}
      <div className="w-full h-[63px] flex items-center justify-center px-[35px]">
        <h1 className="text-2xl font-gill-bold text-center text-black dark:text-white">
          {t('show.title')}
        </h1>
      </div>

      {/* Content - 35px side padding */}
      <div className="w-full px-[35px] pt-md">
        {shows.length === 0 ? (
          <div className="text-center text-neutral-500 mt-xl text-lg">
            {t('show.noShows')}
          </div>
        ) : (
          <div className="flex flex-col gap-md items-center">
            {shows.map((show) => (
              <ShowCard key={show.id} show={show} onStartShow={handleStartShow} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
