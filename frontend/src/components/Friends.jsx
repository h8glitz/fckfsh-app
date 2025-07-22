import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useTranslation } from "../utils/i18n";

const Friends = () => {
  const { user } = useAuth();
  const { getFriends, getCachedData, isLoading, getReferralLink } = useData();
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [error, setError] = useState(null);
  const [generatingReferral, setGeneratingReferral] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [referralLink, setReferralLink] = useState(''); // Новое состояние для ссылки
  const [isAnimating, setIsAnimating] = useState(false); // Новое состояние для анимации кнопки
  const { t } = useTranslation();

  const friendsInfo = [
    { icon: "/icons/invite/mailing.svg", text: t("shareReferral") },
    { icon: "/icons/invite/present.svg", text: t("playTogether") },
    { icon: "/icons/invite/percent.svg", text: t("getPercent") },
  ];

  // Загрузка данных с использованием кэша
  useEffect(() => {
    const loadFriends = async () => {
      try {
        // Сначала показываем кэшированные данные если есть
        const cachedFriends = getCachedData('friends');
        if (cachedFriends && Array.isArray(cachedFriends)) {
          const acceptedFriends = cachedFriends.map(friend => ({
            id: friend.id,
            name: friend.username,
            avatar: friend.avatar || "/icons/avatar.svg",
            income: friend.potentialBonus || 0,
            isReferral: friend.isReferral
          }));
          setFriends(acceptedFriends);
        }
        
        // Затем загружаем актуальные данные
        const friendsData = await getFriends();
        
        // Преобразуем новый формат данных в старый для совместимости
        if (friendsData && friendsData.friends && Array.isArray(friendsData.friends)) {
          const acceptedFriends = friendsData.friends.map(friend => ({
            id: friend.id,
            name: friend.username,
            avatar: friend.avatar || "/icons/avatar.svg",
            income: friend.potentialBonus || 0,
            isReferral: friend.isReferral
          }));
          
          setFriends(acceptedFriends);
        } else {
          setFriends([]);
        }
        setPendingRequests([]); // В новой системе нет pending запросов
        setError(null);
      } catch (err) {
        console.error("Ошибка при загрузке друзей:", err);
        setError("Не удалось загрузить список друзей");
      }
    };

    loadFriends();
  }, [getFriends, getCachedData]);

  useEffect(() => {
    const loadReferralLink = async () => {
      try {
        setGeneratingReferral(true);
        const link = await getReferralLink();
        setReferralLink(link);
      } catch (err) {
        console.error("Ошибка при загрузке реферальной ссылки:", err);
        setError("Не удалось загрузить реферальную ссылку");
      } finally {
        setGeneratingReferral(false);
      }
    };

    loadReferralLink();
  }, [getReferralLink]);

  const handleCopyLink = async () => {
    if (!referralLink) return; // Не копировать, если ссылки нет

    const tg = window.Telegram?.WebApp;
    try {
      if (tg && tg.copyText) {
        tg.copyText(referralLink);
      } else {
        await navigator.clipboard.writeText(referralLink);
      }

      if (tg && tg.showAlert) {
        tg.showAlert("Реферальная ссылка скопирована!");
      } else {
        alert("Реферальная ссылка скопирована!");
      }
    } catch (err) {
      console.error("Ошибка при копировании:", err);
      if (tg && tg.showAlert) {
        tg.showAlert("Не удалось скопировать ссылку.");
      } else {
        alert("Не удалось скопировать ссылку.");
      }
    }
  };

  const handlePressStartAnimation = () => {
    setIsAnimating(true);
  };

  const handlePressEndAnimation = () => {
    setIsAnimating(false);
  };

  // Функция для принудительного обновления
  const handleRefresh = async () => {
    if (isRefreshing) return;
    
    try {
      setIsRefreshing(true);
      const friendsData = await getFriends(true); // Принудительное обновление
      
      if (friendsData && friendsData.friends && Array.isArray(friendsData.friends)) {
        const acceptedFriends = friendsData.friends.map(friend => ({
          id: friend.id,
          name: friend.username,
          avatar: friend.avatar || "/icons/avatar.svg",
          income: friend.potentialBonus || 0,
          isReferral: friend.isReferral
        }));
        
        setFriends(acceptedFriends);
      } else {
        setFriends([]);
      }
      setError(null);
    } catch (err) {
      console.error("Ошибка при обновлении друзей:", err);
      setError("Не удалось обновить список друзей");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleAcceptFriend = async (userId) => {
    // Заглушка для совместимости
    console.log('acceptFriend deprecated');
  };

  const handleRejectFriend = async (userId) => {
    // Заглушка для совместимости
    console.log('rejectFriend deprecated');
  };



  return (
    <div className="min-h-screen w-full flex justify-center bg-[#e3e2e3] overflow-y-auto">
      <div className="flex flex-col items-center w-full max-w-[600px] px-0 pb-0">
        <div className="bg-[#555] text-white text-center w-full py-4 text-lg font-extrabold rounded-none pt-[50px] relative">
          {t("friendsTitle")}
        </div>
        <div className="flex flex-col items-center bg-[#e3e2e3] w-full p-4">
          {/* Информационные блоки */}
          {friendsInfo.map((item, index) => (
            <div key={index} className="flex items-center w-11/12 max-w-[350px] gap-3 my-3">
              <img src={item.icon} alt="icon" className="w-8 h-8 object-contain" />
              <span className="text-left text-gray-700 font-xl ">{item.text}</span>
            </div>
          ))}

          {/* Кнопка "Пригласить друга" */}
          <button
            onClick={handleCopyLink}
            onMouseDown={handlePressStartAnimation}
            onMouseUp={handlePressEndAnimation}
            onTouchStart={handlePressStartAnimation}
            onTouchEnd={handlePressEndAnimation}
            disabled={generatingReferral || !referralLink}
            className={`block w-11/12 max-w-full bg-white text-black text-center py-3 mt-4 rounded-xl text-xl font-bold border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-150 ease-in-out ${isAnimating ? 'scale-95' : 'scale-100'}`}
          >
            {generatingReferral ? t("generatingLink") : t("inviteFriend")}
          </button>

          {/* Входящие запросы дружбы */}
          {pendingRequests.length > 0 && (
            <div className="w-11/12 mt-6">
              <h3 className="text-lg font-bold mb-3">Входящие запросы</h3>
              <div className="bg-white rounded-lg p-4">
                {pendingRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between mb-3 p-3 border-b last:border-0">
                    <div className="flex items-center">
                      <img
                        src={request.avatar}
                        alt={`${request.name} avatar`}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <span className="ml-3 font-medium">{request.name}</span>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleAcceptFriend(request.userId)}
                        className="px-3 py-1 bg-green-500 text-white rounded-md text-sm"
                      >
                        Принять
                      </button>
                      <button
                        onClick={() => handleRejectFriend(request.userId)}
                        className="px-3 py-1 bg-red-500 text-white rounded-md text-sm"
                      >
                        Отклонить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Список друзей */}
          {friends.length > 0 ? (
            <div className="w-11/12 mt-6">
              <h3 className="text-[24px] text-[#424242] font-bold mb-3 text-center font-gill-bold">Доход</h3>
              <div className="rounded-lg p-4">
                {friends.map((friend) => (
                  <div key={friend.id} className="flex items-center justify-between mb-3 pb-3 border-b last:border-0 bg-white rounded-full p-3">
                    <div className="flex items-center">
                      <img
                        src={friend.avatar}
                        alt={`${friend.name} avatar`}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="ml-3">
                        <div className="font-gill-bold text-[20px] text-[#424242]">{friend.name}</div>
                        <div className="text-sm text-green-600">{friend.status}</div>
                      </div>
                    </div>
                    {friend.income > 0 && (
                      <div className="text-green-600 font-gill-semibold text-xl">+{friend.income}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="w-11/12 mt-6 text-center text-gray-500">
              {!error && t("noFriends")}
              {error && <div className="text-red-500">{error}</div>}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Friends;
