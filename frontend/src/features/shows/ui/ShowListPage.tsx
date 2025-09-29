import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShowCard, showModel, ShowStatus } from '@/entities/show';
import { useAuth } from '@/features/auth';
import { LoadingScreen } from '@/shared/ui';

export const ShowListPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'active' | 'upcoming' | 'ended'>('active');

  useEffect(() => {
    // Загрузка показов
    const loadShows = async () => {
      try {
        setLoading(true);
        // TODO: Заменить на реальный API вызов
        // const response = await showApi.getShows();
        
        // Временные данные для демонстрации
        const mockShows = [
          {
            id: 1,
            name: 'Summer Fashion Week',
            description: 'Летняя неделя моды с эксклюзивными призами',
            brandId: 1,
            brandName: 'Versace',
            brandLogo: '/shows/brand_icons/versace.svg',
            startDate: new Date().toISOString(),
            endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
            status: ShowStatus.ACTIVE,
            totalStages: 5,
            currentStage: 2,
            reward: 1000,
            participantsCount: 150,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 2,
            name: 'Winter Collection Show',
            description: 'Зимняя коллекция от ведущих дизайнеров',
            brandId: 2,
            brandName: 'Alexander McQueen',
            brandLogo: '/shows/brand_icons/alexandermcq.svg',
            startDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
            endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
            status: ShowStatus.UPCOMING,
            totalStages: 3,
            reward: 500,
            participantsCount: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ];

        showModel.initShows(mockShows);
      } catch (error) {
        console.error('Ошибка загрузки показов:', error);
      } finally {
        setLoading(false);
      }
    };

    loadShows();
  }, []);

  const handleShowClick = (show: any) => {
    // Проверяем, участвует ли пользователь
    const isParticipant = showModel.isParticipant(show.id, user?.id || 0);
    
    if (isParticipant) {
      // Если участвует - переходим к этапам
      navigate('/stagesshow', { state: { showId: show.id } });
    } else if (show.status === ShowStatus.ACTIVE || show.status === ShowStatus.UPCOMING) {
      // Если не участвует - предложить присоединиться
      if (window.Telegram?.WebApp?.showConfirm) {
        window.Telegram.WebApp.showConfirm('Хотите принять участие в этом показе?');
        // TODO: Обработать подтверждение через другой способ
      } else if (window.confirm('Хотите принять участие в этом показе?')) {
        // TODO: Вызов API для регистрации участника
        console.log('Регистрация на показ', show.id);
      }
    }
  };

  const filteredShows = showModel.getShowsByStatus(
    activeTab === 'active' ? ShowStatus.ACTIVE :
    activeTab === 'upcoming' ? ShowStatus.UPCOMING :
    ShowStatus.ENDED
  );

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-14">
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Заголовок */}
        <h1 className="text-3xl font-bold text-center mb-6">Показы</h1>

        {/* Табы */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-lg shadow-sm p-1 flex gap-1">
            <button
              onClick={() => setActiveTab('active')}
              className={`px-4 py-2 rounded-md transition-colors ${
                activeTab === 'active'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Активные
            </button>
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-4 py-2 rounded-md transition-colors ${
                activeTab === 'upcoming'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Скоро
            </button>
            <button
              onClick={() => setActiveTab('ended')}
              className={`px-4 py-2 rounded-md transition-colors ${
                activeTab === 'ended'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Завершенные
            </button>
          </div>
        </div>

        {/* Список показов */}
        <div className="grid gap-4 md:grid-cols-2">
          {filteredShows.map((show) => (
            <ShowCard
              key={show.id}
              show={show}
              onClick={handleShowClick}
            />
          ))}
        </div>

        {filteredShows.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            <p>Нет показов в этой категории</p>
          </div>
        )}
      </div>
    </div>
  );
};