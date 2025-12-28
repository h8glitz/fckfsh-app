/**
 * BrandPage Component
 *
 * Main brand page showing brand details, stats, and members
 * Restored from original with full functionality
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { brandApi } from '../api/brandApi';
import { brandNewsApi, type BrandNews } from '@/shared/api/brandNews';
import { authApi } from '@/shared/api';
import type { Brand } from '../model/types';
import { NewsCard } from '@/features/news/ui/NewsCard';

// Порядок ролей от низшей к высшей

interface BrandMember {
  id: number;
  userId: number;
  brandId: number;
  role: string;
  joinedAt: string;
  user?: {
    id: number;
    username: string;
    avatar?: string;
  };
  User?: {
    id: number;
    username: string;
    avatar?: string;
  };
}

interface BrandWithMembers extends Brand {
  BrandMembers?: BrandMember[];
  subscribersCount?: number;
  stats?: {
    reputation?: number;
    profitability?: number;
    innovation?: number;
    level?: number;
    experience?: number;
  };
}

export const BrandPage: React.FC = () => {
  const navigate = useNavigate();
  const { brandId: urlBrandId } = useParams<{ brandId: string }>();
  const { t } = useTranslation();

  const [brandData, setBrandData] = useState<BrandWithMembers | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isCurrentUserLeader, setIsCurrentUserLeader] = useState(false);
  const [isCurrentUserCreator, setIsCurrentUserCreator] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [brandNews, setBrandNews] = useState<BrandNews[]>([]);
  const [displayedNewsCount, setDisplayedNewsCount] = useState(3);
  const [newsLikes, setNewsLikes] = useState<Record<number, boolean>>({});

  const brandId = urlBrandId;

  useEffect(() => {
    const fetchBrandData = async () => {
      if (!brandId) {
        setError('Не указан ID бренда');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Загружаем основные данные бренда и профиль пользователя
        const [brandDetails, profile] = await Promise.all([
          brandApi.getById(parseInt(brandId)),
          authApi.getProfile(),
        ]);

        // Пытаемся загрузить статистику, но если она не доступна - используем данные из brandDetails
        let brandStats = {};
        try {
          if (brandApi.getStats) {
            brandStats = await brandApi.getStats(parseInt(brandId));
          }
        } catch (error) {
          console.log('Статистика бренда недоступна, используем значения по умолчанию');
          brandStats = {};
        }

        setCurrentUserId(profile.id);

        // Получаем участников
        const members = await brandApi.getMembers(parseInt(brandId));

        setBrandData({
          ...brandDetails,
          BrandMembers: members,
          stats: brandStats,
        });

        // Проверяем, является ли текущий пользователь участником бренда
        const currentUserMember = members?.find((member: any) => {
          const user = member.user || member.User;
          return user && user.id === profile.id;
        });

        // Если пользователь является участником
        if (currentUserMember) {
          setIsMember(true);
          setIsSubscribed(true); // Участники автоматически подписаны
        } else {
          // Проверяем статус подписки для не-участников
          try {
            const subscriptionStatus = await brandApi.getSubscriptionStatus(parseInt(brandId));
            setIsSubscribed(subscriptionStatus.subscribed);
          } catch (err) {
            console.log('Не удалось проверить статус подписки');
          }
        }

        // @ts-ignore - роль может быть строкой
        const isLeader = Boolean(
          currentUserMember &&
          (currentUserMember.role === 'руководитель' ||
            currentUserMember.role === 'Руководитель' ||
            currentUserMember.role === 'admin')
        );

        setIsCurrentUserLeader(isLeader);

        // Проверяем, является ли пользователь создателем бренда
        const isCreator = brandDetails.creatorId === profile.id;
        setIsCurrentUserCreator(isCreator);

        // Загружаем новости бренда (только одобренные для обычных пользователей)
        try {
          const news = await brandNewsApi.getBrandNews(parseInt(brandId), isCreator || isLeader);
          setBrandNews(news);
          // Инициализируем состояние лайков из ответа сервера
          const likesState: Record<number, boolean> = {};
          news.forEach((n: any) => {
            if (n.liked !== undefined) {
              likesState[n.id] = n.liked;
            }
          });
          setNewsLikes(likesState);
          console.log(`📰 [BrandPage] Загружено ${news.length} новостей для бренда ${brandId}`);
        } catch (err) {
          console.error('Ошибка при загрузке новостей бренда:', err);
          // Не прерываем загрузку страницы из-за ошибки новостей
        }
      } catch (err: any) {
        console.error('Ошибка при загрузке данных бренда:', err);
        setError('Не удалось загрузить данные бренда');
        
        // Если бренд не найден (404), инвалидируем кэш списка брендов
        if (err?.message?.includes('не найден') || err?.message?.includes('not found')) {
          sessionStorage.removeItem('brandListCache');
          sessionStorage.removeItem('brandListCacheTime');
          console.log('🗑️ [BrandPage] Кэш списка брендов инвалидирован');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBrandData();
  }, [brandId]);

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    const handleBack = () => navigate('/brands');

    // Показываем кнопку "назад" и настраиваем её
    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, [navigate]);

  const roleToDisplay = (role: string) => {
    switch (role.toLowerCase()) {
      case 'member':
        return t('member') || 'Участник';
      case 'дизайнер':
        return t('designer') || 'Дизайнер';
      case 'менеджер':
        return t('manager') || 'Менеджер';
      case 'креативный директор':
        return t('creativeDirector') || 'Креативный директор';
      case 'руководитель':
        return t('leader') || 'Руководитель';
      case 'admin':
        return 'Админ';
      default:
        return role;
    }
  };


  const handleSubscribe = async () => {
    try {
      await brandApi.subscribeToBrand(parseInt(brandId!));
      setIsSubscribed(true);
    } catch (error) {
      console.error('Ошибка подписки:', error);
      alert('Не удалось подписаться на бренд');
    }
  };

  const handleUnsubscribe = async () => {
    try {
      await brandApi.unsubscribeFromBrand(parseInt(brandId!));
      setIsSubscribed(false);
    } catch (error) {
      console.error('Ошибка отписки:', error);
      alert('Не удалось отписаться от бренда');
    }
  };

  const handleNewsLike = async (newsId: number, index: number) => {
    try {
      // Оптимистичное обновление
      const currentLiked = newsLikes[newsId] || false;
      setNewsLikes(prev => ({ ...prev, [newsId]: !currentLiked }));
      
      setBrandNews(prev => prev.map((news, i) => 
        i === index ? { 
          ...news, 
          likes: currentLiked ? news.likes - 1 : news.likes + 1 
        } : news
      ));

      // Вызов API
      const { brandNewsApi: api } = await import('../api/brandNewsApi');
      await api.toggleLike(newsId);
    } catch (error) {
      console.error('Ошибка при лайке новости:', error);
      // Откатываем изменения
      const currentLiked = newsLikes[newsId] || false;
      setNewsLikes(prev => ({ ...prev, [newsId]: currentLiked }));
    }
  };





  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-ui-page-bg">
        <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
      </div>
    );
  }

  if (error || !brandData) {
    return (
      <div className="screen-brand flex flex-col h-screen bg-ui-page-bg p-md rounded-lg overflow-auto relative pb-[80px]">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="text-brand-error font-semibold mb-sm">
              {error || 'Не удалось загрузить данные бренда'}
            </p>
            <button
              onClick={() => navigate('/brands')}
              className="bg-bg-surface text-neutral-700 px-md py-sm rounded-full"
            >
              К списку брендов
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Получаем значения статистики или используем значения по умолчанию
  const reputation = brandData.stats?.reputation || brandData.reputation || 0;
  const profitability = brandData.stats?.profitability || brandData.profitability || 0;
  const innovation = brandData.stats?.innovation || brandData.innovation || 0;
  const level = brandData.stats?.level || brandData.level || 1;
  const experience = brandData.stats?.experience || brandData.experience || 0;

  // Рассчитываем проценты для отображения в графиках (максимум 100%)
  const reputationPercent = Math.min(reputation, 100);
  const profitabilityPercent = Math.min(profitability, 100);
  const innovationPercent = Math.min(innovation, 100);

  return (
    <div className="screen-brand flex flex-col min-h-screen bg-ui-page-bg p-md rounded-lg overflow-auto relative pb-[96px]">
      {/* Кнопка "Настройки" - только для создателя */}
      {isCurrentUserCreator && (
        <button
          onClick={() => navigate(`/brand/${brandId}/settings`)}
          className="absolute top-md right-md hover:opacity-70 transition-opacity"
          aria-label="Настройки"
        >
          <img 
            src="/icons/brand-settings.svg" 
            alt="Settings" 
            width="28" 
            height="28" 
            className="w-[28px] h-[28px] mt-[80px]"
          />
        </button>
      )}

      {/* Profile Section */}
      <div className="flex flex-col items-center mt-[48px]">
        <div className="w-[80px] h-[80px] rounded-full border-2 border-neutral-900 bg-bg-surface flex items-center justify-center text-2xl font-semibold text-neutral-500 overflow-hidden">
          {brandData.logo ? (
            <img
              src={
                // S3 URL (starts with https://)
                brandData.logo.startsWith('https://') || brandData.logo.startsWith('http://')
                  ? brandData.logo
                  : // Local file (legacy support)
                    brandData.logo.startsWith('/uploads/') || brandData.logo.startsWith('uploads/')
                    ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}/${brandData.logo.replace(/^\/+/, '')}`
                    : // Other (direct path)
                      brandData.logo
              }
              alt="Логотип бренда"
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{brandData.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
      </div>

      {/* Brand Name */}
      <div className="flex justify-center items-center font-gill-bold text-neutral-900 dark:text-[#FFFFFF]" style={{ fontSize: '24px'}}>
        {brandData.name}
      </div>

      {/* Количество подписчиков - показываем всегда */}
      <div className="text-center px-md" style={{ marginBottom: '5px' }}>
        <div className="font-bold text-black dark:text-[#FFFFFF]" style={{ fontSize: '18px' }}>
          {(brandData.subscribersCount ?? brandData.membersCount ?? 0).toLocaleString('ru-RU')}
        </div>
        <div className="font-gill-light text-black dark:text-[#FFFFFF]" style={{ fontSize: '12px', marginTop: '-5px' }}>
          Подписчиков
        </div>
      </div>

      {/* Кнопка подписки (показывается только не участникам) */}
      {!isMember && (
        <div className="flex justify-center" style={{ marginBottom: '5px' }}>
          <button
            onClick={isSubscribed ? handleUnsubscribe : handleSubscribe}
            className={`px-lg py-sm rounded-full text-sm font-gill-bold transition-opacity hover:opacity-90 ${
              isSubscribed
                ? 'bg-neutral-200 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-300'
                : 'bg-neutral-900 dark:bg-[#B4B4B4] text-white dark:text-[#090909]'
            }`}
          >
            {isSubscribed ? 'Отписаться' : 'Подписаться'}
          </button>
        </div>
      )}

      {/* Description - показываем всем */}
      <div className="text-center font-gill-light text-neutral-700 dark:text-[#FFFFFF] mb-md px-md" style={{ fontSize: '18px' }}>
        {brandData.description || 'Нет описания'}
      </div>

      {/* Progress - Level and Experience Bar (только для участников) */}
      {isMember && (
        <div className="flex items-center justify-center mb-lg">
          <div className="w-[44px] h-[44px] rounded-full bg-bg-surface dark:bg-[#040404] flex items-center justify-center text-2xl font-gill-bold text-neutral-900 dark:text-[#DDDDDD] border-0 z-10">
            {level}
          </div>
          <div className="flex-grow h-6 rounded-full relative max-w-[180px] -ml-md shadow-none bg-[#CBCBCB] dark:bg-[#343434]">
            <div
              className="h-full rounded-full bg-[#FBFBFB] dark:bg-[#040404]"
              style={{
                width: `${Math.min((experience / 100) * 100, 100)}%`,
              }}
            ></div>
          </div>
        </div>
      )}

      {/* Stats Block - Three vertical bars (только для участников) */}
      {isMember && (
        <div className="flex justify-center items-center mb-xl">
        <div className="flex flex-col gap-xs text-sm font-gill-bold text-neutral-600 dark:text-[#AFAFAF] mr-lg">
          <span className="flex items-center">
            <div className="w-[12px] h-[12px] rounded-full bg-brand-stats-reputation mr-sm"></div>
            {t('reputation') || 'Репутация'} - <span className="ml-xs">{reputationPercent}%</span>
          </span>
          <span className="flex items-center">
            <div className="w-[12px] h-[12px] rounded-full bg-brand-stats-profitability mr-sm"></div>
            {t('profitability') || 'Прибыльность'} -{' '}
            <span className="ml-xs">{profitabilityPercent}%</span>
          </span>
          <span className="flex items-center">
            <div className="w-[12px] h-[12px] rounded-full bg-brand-stats-innovation mr-sm"></div>
            {t('innovation') || 'Инновации'} - <span className="ml-xs">{innovationPercent}%</span>
          </span>
        </div>

        <div className="flex gap-md">
          <div className="w-[20px] h-[80px] rounded-md relative bg-[#CBCBCB] dark:bg-[#040404]">
            <div
              className="absolute bottom-0 w-full rounded-md bg-[#FBFBFB] dark:bg-[#343434]"
              style={{
                height: `${reputationPercent}%`
              }}
            ></div>
          </div>
          <div className="w-[20px] h-[80px] rounded-md relative bg-[#CBCBCB] dark:bg-[#040404]">
            <div
              className="absolute bottom-0 w-full rounded-md bg-[#FBFBFB] dark:bg-[#343434]"
              style={{
                height: `${profitabilityPercent}%`
              }}
            ></div>
          </div>
          <div className="w-[20px] h-[80px] rounded-md relative bg-[#CBCBCB] dark:bg-[#040404]">
            <div
              className="absolute bottom-0 w-full rounded-md bg-[#FBFBFB] dark:bg-[#343434]"
              style={{
                height: `${innovationPercent}%`
              }}
            ></div>
          </div>
        </div>
        </div>
      )}

      {/* Кнопка "Добавить новость" для создателя бренда */}
      {isCurrentUserCreator && (
        <div className="flex justify-center mb-lg">
          <button
            onClick={() => navigate(`/brand/${brandId}/add-news`)}
            className="text-white dark:text-[#000000] px-lg py-sm rounded-xl font-gill-bold hover:opacity-90 transition-opacity flex items-center gap-sm bg-[#767676] dark:bg-[#B4B4B4]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-current">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Добавить новость
          </button>
        </div>
      )}



      {/* News Section */}
      {brandNews.length > 0 && (
        <div className="brand-news">
          <div className="px-5">
            {brandNews.slice(0, displayedNewsCount).map((news) => (
              <NewsCard
                key={news.id}
                news={{
                  id: news.id,
                  title: news.title,
                  content: news.content,
                  image: news.imageUrl || null,
                  imageUrl: news.imageUrl || null,
                  views: news.views,
                  likes: news.likes,
                  commentsCount: news.comments,
                  source: 'brand', // Указываем source чтобы скрыть комментарии
                  brandId: news.brandId,
                  brand: undefined, // Не передаём бренд чтобы не показывать шапку
                  createdBy: news.createdBy,
                  liked: newsLikes[news.id] || false,
                }}
                onClick={() => {}}
                onLike={() => handleNewsLike(news.id, brandNews.indexOf(news))}
              />
            ))}
            {brandNews.length > displayedNewsCount && (
              <div className="text-center">
                <button 
                  onClick={() => setDisplayedNewsCount(prev => Math.min(prev + 5, brandNews.length))}
                  className="text-white text-sm font-gill-bold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
                  style={{ backgroundColor: '#000000' }}
                >
                  Загрузить ещё {Math.min(5, brandNews.length - displayedNewsCount)} новостей
                </button>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
