import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/utils/i18n';
import { useAuth } from '@/features/auth';
import { useFriends } from '../model/useFriends';
import { FriendCard } from '@/entities/friend';

export const FriendsPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [referralLink, setReferralLink] = useState('');
  const [generatingLink, setGeneratingLink] = useState(false);
  
  const limit = 5;
  
  const { 
    friends, 
    totalFriends, 
    loading, 
    error,
    refreshFriends,
    searchFriends 
  } = useFriends({
    limit,
    offset: (page - 1) * limit,
    search: searchTerm
  });

  // Генерация реферальной ссылки
  useEffect(() => {
    const generateReferralLink = async () => {
      if (!user) return;
      
      try {
        setGeneratingLink(true);
        // TODO: Заменить на реальный API вызов
        // const response = await authApi.generateReferralLink();
        // setReferralLink(response.link);
        
        // Временная заглушка
        setTimeout(() => {
          setReferralLink(`https://t.me/fckfshbot?start=ref_${user.id}`);
          setGeneratingLink(false);
        }, 1000);
      } catch (err) {
        console.error('Ошибка при генерации реферальной ссылки:', err);
        setGeneratingLink(false);
      }
    };

    generateReferralLink();
  }, [user]);

  // Обработка поиска
  useEffect(() => {
    searchFriends(searchTerm);
  }, [searchTerm, searchFriends]);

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

  const handleSearchToggle = () => {
    if (showSearch) {
      setSearchTerm('');
    }
    setShowSearch(!showSearch);
  };

  const friendsInfo = [
    { icon: '/icons/invite/mailing.svg', text: t('shareReferral') },
    { icon: '/icons/invite/present.svg', text: t('playTogether') },
    { icon: '/icons/invite/percent.svg', text: t('getPercent') },
  ];

  return (
    <div className="min-h-screen w-full flex justify-center bg-[#e3e2e3] overflow-y-auto pt-14">
      <div className="flex flex-col items-center w-full max-w-[600px] px-0 pb-0">
        {/* Заголовок с поиском */}
        <div className="text-black w-full py-2 rounded-none pt-[40px] relative flex flex-col items-center">
          <div className="flex justify-center items-center w-full relative px-4">
            <span className="text-3xl font-extrabold">{t('referralsTitle')}</span>
            <button onClick={handleSearchToggle} className="p-2 absolute right-4">
              <img src="/icons/search_player.svg" alt="Search" className="w-6 h-6" />
            </button>
          </div>
          
          {showSearch && (
            <div className="w-10/12 mt-4">
              <input
                id="search-input"
                type="text"
                placeholder={t('searchReferralPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-2 bg-transparent border-b border-gray-400 rounded-none text-black placeholder-gray-500 focus:outline-none text-lg"
                autoFocus
              />
            </div>
          )}
        </div>

        <div className="flex flex-col items-center bg-[#e3e2e3] w-full p-4 pt-2">
          {/* Информационные блоки */}
          {friendsInfo.map((item, index) => (
            <div key={index} className="flex items-center w-11/12 max-w-[350px] gap-3 my-3">
              <img src={item.icon} alt="icon" className="w-8 h-8 object-contain" />
              <span className="text-left text-gray-700 font-xl">{item.text}</span>
            </div>
          ))}

          {/* Кнопка "Пригласить друга" */}
          <button
            onClick={handleCopyLink}
            onMouseDown={() => setIsAnimating(true)}
            onMouseUp={() => setIsAnimating(false)}
            onTouchStart={() => setIsAnimating(true)}
            onTouchEnd={() => setIsAnimating(false)}
            disabled={generatingLink || !referralLink}
            className={`block w-11/12 max-w-full bg-white text-black text-center py-3 mt-4 rounded-xl text-xl font-bold border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 ease-in-out ${
              isAnimating ? 'scale-95' : 'scale-100'
            }`}
          >
            {generatingLink ? t('generatingLink') : t('inviteFriend')}
          </button>

          {/* Список друзей */}
          {loading && (
            <div className="w-11/12 mt-6 text-center">
              <div className="text-gray-500">Загрузка...</div>
            </div>
          )}

          {error && (
            <div className="w-11/12 mt-6 text-center">
              <div className="text-red-500">{error}</div>
              <button 
                onClick={refreshFriends} 
                className="mt-2 text-blue-600 underline"
              >
                Попробовать снова
              </button>
            </div>
          )}

          {!loading && !error && friends.length > 0 && (
            <div className="w-11/12 mt-6">
              <div className="rounded-lg p-4">
                {friends.map((friend) => (
                  <div key={friend.id} className="mb-3">
                    <FriendCard
                      friend={friend}
                      showActions={false}
                      className="bg-white rounded-full"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {!loading && !error && friends.length === 0 && (
            <div className="w-11/12 mt-6 text-center text-gray-500">
              {t('noFriends')}
            </div>
          )}

          {/* Пагинация */}
          {totalFriends > limit && (
            <div className="flex justify-center items-center gap-4 mt-6 mb-4">
              <button
                onClick={() => setPage(prev => Math.max(1, prev - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-white text-black rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Предыдущая
              </button>
              <span className="text-gray-700">
                Страница {page} из {Math.ceil(totalFriends / limit)}
              </span>
              <button
                onClick={() => setPage(prev => Math.min(Math.ceil(totalFriends / limit), prev + 1))}
                disabled={page === Math.ceil(totalFriends / limit)}
                className="px-4 py-2 bg-white text-black rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Следующая
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};