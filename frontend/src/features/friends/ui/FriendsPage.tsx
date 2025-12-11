import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from '@/utils/i18n';
import { useAuth } from '@/features/auth';
import { useDataCache as useData } from '@/features/data-cache';
import { authApi } from '@/shared/api';

interface ReferralStats {
  level: number;
  incomePercentage: number;
  invitedCount: number;
  maxInvites: number;
  totalIncome: number;
}

export const FriendsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { getFriends, getCachedData, getReferralLink, getReferralStats, invalidateCache, getUserBalance } = useData();

  const [friends, setFriends] = useState<any[]>([]);
  const [totalFriends, setTotalFriends] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatingReferral, setGeneratingReferral] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [referralLink, setReferralLink] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  // Инициализируем с null, чтобы показать loading пока не загрузятся реальные данные
  const [referralStats, setReferralStats] = useState<ReferralStats | null>(null);

  // Refs для предотвращения множественных вызовов
  const linkInitialized = useRef(false);
  const statsInitialized = useRef(false);

  // Загрузка друзей
  useEffect(() => {
    const loadFriends = async () => {
      try {
        const hasParams = searchTerm || page !== 1;

        if (hasParams) {
          const params = {
            limit,
            offset: (page - 1) * limit,
            search: searchTerm,
          };
          const friendsData = await getFriends(params);

          if (friendsData?.friends && Array.isArray(friendsData.friends)) {
            const acceptedFriends = friendsData.friends.map((friend: any) => ({
              id: friend.id,
              name: friend.username,
              avatar: friend.avatar || '/icons/avatar.svg',
              income: friend.potentialBonus ?? 0,
              isReferral: friend.isReferral,
            }));

            setFriends(acceptedFriends);
            setTotalFriends(friendsData.total ?? 0);
          } else {
            setFriends([]);
            setTotalFriends(0);
          }
        } else {
          // Кэш для первой страницы
          const cachedData = getCachedData('friends');
          if (cachedData?.friends && Array.isArray(cachedData.friends)) {
            console.log('⚡ [FriendsPage] Показываем друзей из кэша:', cachedData.friends.length);
            const acceptedFriends = cachedData.friends.map((friend: any) => ({
              id: friend.id,
              name: friend.username,
              avatar: friend.avatar || '/icons/avatar.svg',
              income: friend.potentialBonus ?? 0,
              isReferral: friend.isReferral,
            }));
            setFriends(acceptedFriends);
            setTotalFriends(cachedData.total ?? 0);
          }

          // Обновляем в фоне
          const friendsData = await getFriends();

          if (friendsData?.friends && Array.isArray(friendsData.friends)) {
            const acceptedFriends = friendsData.friends.map((friend: any) => ({
              id: friend.id,
              name: friend.username,
              avatar: friend.avatar || '/icons/avatar.svg',
              income: friend.potentialBonus ?? 0,
              isReferral: friend.isReferral,
            }));

            setFriends(acceptedFriends);
            setTotalFriends(friendsData.total ?? 0);
          } else if (!cachedData) {
            setFriends([]);
            setTotalFriends(0);
          }
        }

        setError(null);
      } catch (err) {
        console.error('Ошибка при загрузке друзей:', err);
        const cachedData = getCachedData('friends');
        if (!cachedData) {
          setError('Не удалось загрузить список друзей');
        }
      }
    };

    loadFriends();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, limit, searchTerm]);

  // Загрузка реферальной ссылки
  useEffect(() => {
    if (linkInitialized.current) return;
    linkInitialized.current = true;

    const loadReferralLink = async () => {
      try {
        const cachedLink = getCachedData('referralLink');
        if (cachedLink) {
          console.log('⚡ [FriendsPage] Реферальная ссылка из кэша');
          setReferralLink(cachedLink);
          setGeneratingReferral(false);

          // Обновляем в фоне один раз
          getReferralLink().then(link => setReferralLink(link)).catch(() => {});
          return;
        }

        setGeneratingReferral(true);
        const link = await getReferralLink();
        setReferralLink(link);
      } catch (err) {
        console.error('Ошибка при загрузке реферальной ссылки:', err);
      } finally {
        setGeneratingReferral(false);
      }
    };

    loadReferralLink();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Загрузка статистики рефералов
  useEffect(() => {
    if (statsInitialized.current) return;
    statsInitialized.current = true;

    const loadReferralStats = async () => {
      try {
        setStatsLoading(true);

        // Проверяем кэш
        const cachedStats = getCachedData('referralStats');
        if (cachedStats) {
          console.log('⚡ [FriendsPage] Статистика рефералов из кэша');
          setReferralStats({
            level: cachedStats.level,
            incomePercentage: cachedStats.incomePercentage,
            invitedCount: cachedStats.invitedCount,
            maxInvites: cachedStats.maxInvites,
            totalIncome: cachedStats.totalIncome,
          });
          setStatsLoading(false);

          // Обновляем в фоне один раз
          getReferralStats().then(stats => {
            if (stats) {
              setReferralStats({
                level: stats.level,
                incomePercentage: stats.incomePercentage,
                invitedCount: stats.invitedCount,
                maxInvites: stats.maxInvites,
                totalIncome: stats.totalIncome,
              });
            }
          }).catch(() => {});
          return;
        }

        // Если кэша нет, загружаем с API
        const stats = await getReferralStats();
        if (stats) {
          setReferralStats({
            level: stats.level,
            incomePercentage: stats.incomePercentage,
            invitedCount: stats.invitedCount,
            maxInvites: stats.maxInvites,
            totalIncome: stats.totalIncome,
          });
        }
      } catch (err) {
        console.error('Ошибка при загрузке статистики рефералов:', err);
      } finally {
        setStatsLoading(false);
      }
    };

    loadReferralStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyLink = async () => {
    if (!referralLink) return;

    const tg = window.Telegram?.WebApp;
    try {
      if (tg && tg.copyText) {
        tg.copyText(referralLink);
      } else {
        await navigator.clipboard.writeText(referralLink);
      }

      if (tg && tg.showAlert) {
        tg.showAlert('Реферальная ссылка скопирована!');
      } else {
        alert('Реферальная ссылка скопирована!');
      }
    } catch (err) {
      console.error('Ошибка при копировании:', err);
      if (tg && tg.showAlert) {
        tg.showAlert('Не удалось скопировать ссылку.');
      } else {
        alert('Не удалось скопировать ссылку.');
      }
    }
  };

  const handleRefresh = async () => {
    if (isRefreshing) return;

    try {
      setIsRefreshing(true);
      const params = {
        limit,
        offset: (page - 1) * limit,
        search: searchTerm,
      };
      const friendsData = await getFriends(params, true);

      if (friendsData?.friends && Array.isArray(friendsData.friends)) {
        const acceptedFriends = friendsData.friends.map((friend: any) => ({
          id: friend.id,
          name: friend.username,
          avatar: friend.avatar || '/icons/avatar.svg',
          income: friend.potentialBonus ?? 0,
          isReferral: friend.isReferral,
        }));

        setFriends(acceptedFriends);
        setTotalFriends(friendsData.total ?? 0);
      } else {
        setFriends([]);
        setTotalFriends(0);
      }
      setError(null);
    } catch (err) {
      console.error('Ошибка при обновлении друзей:', err);
      setError('Не удалось обновить список друзей');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleSearchToggle = () => {
    if (showSearch) {
      setSearchTerm('');
    }
    setShowSearch(!showSearch);
  };

  const handleInviteFriend = () => {
    const tg = window.Telegram?.WebApp;
    if (referralLink && tg && tg.shareURL) {
      tg.shareURL(referralLink);
    } else {
      handleCopyLink();
    }
  };

  const handleWithdraw = async () => {
    if (isWithdrawing || !referralStats || referralStats.totalIncome <= 0) return;

    const tg = window.Telegram?.WebApp;

    try {
      setIsWithdrawing(true);
      const result = await authApi.withdrawReferralEarnings();

      // Обновляем статистику
      setReferralStats(prev => prev ? { ...prev, totalIncome: 0 } : null);

      // Инвалидируем кэш баланса и статистики
      invalidateCache('userBalance');
      invalidateCache('referralStats');

      // Принудительно обновляем баланс
      getUserBalance(true);

      if (tg && tg.showAlert) {
        tg.showAlert(result.message);
      } else {
        alert(result.message);
      }
    } catch (err: any) {
      console.error('Ошибка вывода:', err);
      const message = err.message || 'Не удалось вывести средства';
      if (tg && tg.showAlert) {
        tg.showAlert(message);
      } else {
        alert(message);
      }
    } finally {
      setIsWithdrawing(false);
    }
  };

  // Показываем loading или placeholder если статистика еще не загружена
  if (statsLoading || !referralStats) {
    return (
      <div className="min-h-screen w-full flex flex-col bg-ui-page-bg">
        <div className="flex justify-center items-center py-4">
          <h1 className="text-2xl font-gill-bold text-[#000000] dark:text-[#FFFFFF]">Приглашения</h1>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-lg text-[#323232]">Загрузка...</div>
        </div>
      </div>
    );
  }

  // Расчет процента заполнения круга
  const progressPercentage = referralStats.maxInvites > 0
    ? (referralStats.invitedCount / referralStats.maxInvites) * 100
    : 0;
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (progressPercentage / 100) * circumference;

  return (
    <div className="min-h-screen w-full flex flex-col bg-ui-page-bg">
      {/* Основной контент */}
      <div className="flex-1 px-8 pb-6" style={{ paddingTop: '60px' }}>
        {/* Информация о доходе */}
        <div className="text-center mb-2">
          <span className="text-[#323232] dark:text-[#FFFFFF] text-xl font-gill-bold">Ваш доход: </span>
          <span className="text-[#000000] dark:text-[#FFFFFF] font-gill-bold text-xl">{referralStats.incomePercentage}%</span>
        </div>

        {/* Круговой индикатор уровня */}
        <div className="flex justify-center mb-[10px]">
          <div className="relative">
            <svg width="160" height="160">
              {/* Фоновый круг (прогресс бар) с белой заливкой */}
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#4B4D7E"
                strokeWidth="16"
                className="fill-[#FFFFFF] dark:fill-[#030303]"
              />
              {/* Прогресс */}
              <circle
                cx="80"
                cy="80"
                r="70"
                stroke="#6B7FFF"
                strokeWidth="16"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="butt"
                transform="rotate(-90 80 80)"
                style={{ transition: 'stroke-dashoffset 0.3s ease' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl font-gill-bold text-[#000000] dark:text-[#FFFFFF]">{referralStats.level}</div>
              <div className="text-sm font-gill-bold text-[#323232] dark:text-[#FFFFFF]">Уровень</div>
            </div>
          </div>
        </div>

        {/* Приглашено */}
        <div className="text-center mb-2">
          <div className="text-[#323232] dark:text-[#FFFFFF] text-sm font-gill-light">
            Приглашено: <span className="font-gill-bold text-[#000000] dark:text-[#FFFFFF]">
              {referralStats.invitedCount}/{referralStats.maxInvites}
            </span>
          </div>
        </div>

        {/* Общий доход и кнопка вывести */}
        <div className="mb-6">
          <div className="flex justify-center items-center gap-3" style={{ marginBottom: '5px' }}>
            <span className="text-[#323232] dark:text-[#E5E5E5] text-lg font-gill-bold pt-1">Общий доход:</span>
            <div className="flex items-center">
              <span className="text-2xl font-gill-bold text-[#000000] dark:text-[#E5E5E5]">{referralStats.totalIncome}</span>
              <img src="/icons/glam.svg" alt="Glam" className="w-6 h-6 ml-1" />
            </div>
          </div>
          <div className="flex justify-center">
            <button
              onClick={handleWithdraw}
              disabled={isWithdrawing || referralStats.totalIncome <= 0}
              className={`w-[50%] h-[40px] flex items-center justify-center rounded-full font-gill-bold leading-none transition-opacity ${
                referralStats.totalIncome > 0
                  ? 'bg-[#FBFBFB] dark:bg-[#040404] text-[#000000] dark:text-[#FFFFFF] hover:opacity-90'
                  : 'bg-[#FBFBFB] dark:bg-[#040404] text-[#9E9E9E] dark:text-[#666666] cursor-not-allowed'
              }`}
            >
              <span style={{ transform: 'translateY(2px)' }}>{isWithdrawing ? 'Вывод...' : 'Вывести'}</span>
            </button>
          </div>
        </div>

        {/* Заголовок списка */}
        <div className="text-center mb-2">
          <span className="text-[#000000] dark:text-[#FFFFFF] font-gill-bold text-lg">Недавно приглашенные</span>
        </div>

        {/* Список друзей и заглушек */}
        <div className="space-y-3 mb-6">
          {Array.from({ length: 3 }).map((_, index) => {
            const friend = friends[index];

            if (friend) {
              return (
                <div key={friend.id} className="flex items-center">
                  {/* Карточка пользователя */}
                  <div className="flex-1 bg-white dark:bg-[#040404] rounded-full flex items-center justify-between pr-4 py-2 pl-2 shadow-sm">
                    <div className="flex items-center">
                      <img
                        src={friend.avatar}
                        alt={friend.name}
                        className="w-10 h-10 rounded-full object-cover mr-3"
                      />
                      <div>
                        <div className="font-gill-bold text-[#000000] dark:text-[#FFFFFF]">{friend.name}</div>
                        <div className="text-xs text-[#323232] dark:text-[#C9C9C9] font-gill-light">в сети</div>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <span className="text-lg font-gill-bold text-[#000000] dark:text-[#C9C9C9]">{friend.income}</span>
                      <img src="/icons/glam.svg" alt="Glam" className="w-5 h-5 ml-1" />
                    </div>
                  </div>
                </div>
              );
            }

            // Пустые слоты
            const isNextSlot = index === friends.length;
            const text = isNextSlot
              ? "Тут появится следующий\nприглашённый"
              : "Еще один слот свободен";

            return (
               <div key={`empty-${index}`} className="flex items-center">
                  {/* Пустая карточка-заглушка */}
                  <div className="flex-1 h-[56px] rounded-full border-2 border-dashed border-[#D1D1D1] dark:border-[#E5E5E5] flex items-center justify-center">
                     <span className="text-[#9E9E9E] dark:text-[#E5E5E5] text-sm font-gill-light text-center leading-tight whitespace-pre-line">
                       {text}
                     </span>
                  </div>
               </div>
            );
          })}
        </div>

        {/* Кнопка пригласить друга */}
        <div className="px-8 mt-5 mb-8">
          <button
            onClick={handleInviteFriend}
            className="w-full bg-[#FBFBFB] dark:bg-[#040404] text-[#000000] dark:text-[#FFFFFF] rounded-xl py-4 font-gill-bold text-lg hover:opacity-90 transition-opacity"
            disabled={generatingReferral || !referralLink}
          >
            Пригласить друга
          </button>
        </div>
      </div>
    </div>
  );
};
