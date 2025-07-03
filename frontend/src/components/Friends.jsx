import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useTranslation } from "../utils/i18n";

const Friends = () => {
  const { user } = useAuth();
  const { getFriends, getCachedData, isLoading, updateCacheData } = useData();
  const { t } = useTranslation();
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [error, setError] = useState(null);
  const [generatingReferral, setGeneratingReferral] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const friendsInfo = [
    { icon: "/icons/invite/mailing.svg", text: t("friends.shareReferral") },
    { icon: "/icons/invite/present.svg", text: t("friends.playTogether") },
    { icon: "/icons/invite/percent.svg", text: t("friends.getPercent") },
  ];

  // Загрузка данных с использованием кэша
  useEffect(() => {
    const loadFriends = async () => {
      try {
        // Сначала показываем кэшированные данные если есть
        const cachedFriends = getCachedData('friends');
        if (cachedFriends) {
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
        const acceptedFriends = friendsData.map(friend => ({
          id: friend.id,
          name: friend.username,
          avatar: friend.avatar || "/icons/avatar.svg",
          income: friend.potentialBonus || 0,
          isReferral: friend.isReferral
        }));
        
        setFriends(acceptedFriends);
        setPendingRequests([]); // В новой системе нет pending запросов
        setError(null);
      } catch (err) {
        console.error("Ошибка при загрузке друзей:", err);
        setError("Не удалось загрузить список друзей");
      }
    };

    loadFriends();
  }, [getFriends, getCachedData]);

  // Функция для принудительного обновления
  const handleRefresh = async () => {
    if (isRefreshing) return;
    
    try {
      setIsRefreshing(true);
      const friendsData = await getFriends(true); // Принудительное обновление
      
      const acceptedFriends = friendsData.map(friend => ({
        id: friend.id,
        name: friend.username,
        avatar: friend.avatar || "/icons/avatar.svg",
        income: friend.potentialBonus || 0,
        isReferral: friend.isReferral
      }));
      
      setFriends(acceptedFriends);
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

  const handleGenerateReferralLink = async () => {
    try {
      setGeneratingReferral(true);
      const response = await authService.generateFriendReferralLink();
      
      // Автоматически копируем ссылку в буфер обмена
      await navigator.clipboard.writeText(response.referralLink);
      
      // Используем Telegram WebApp уведомление
      const tg = window.Telegram?.WebApp;
      if (tg && tg.showAlert) {
        tg.showAlert(t("friends.linkCopied"));
      } else {
        // Fallback для браузера
        alert(t("friends.linkCopied"));
      }
      
      // Оптимистично обновляем кэш - добавляем потенциального нового друга
      // (это создаст ощущение мгновенного отклика)
    } catch (err) {
      console.error("Ошибка при генерации реферальной ссылки:", err);
      const tg = window.Telegram?.WebApp;
      if (tg && tg.showAlert) {
        tg.showAlert(t("friends.linkError"));
      } else {
        alert(t("friends.linkError"));
      }
    } finally {
      setGeneratingReferral(false);
    }
  };



  return (
    <div className="min-h-screen w-full flex justify-center bg-[#e3e2e3] overflow-y-auto">
      <div className="flex flex-col items-center w-full max-w-[600px] px-0 pb-0">
        <div className="bg-[#555] text-white text-center w-full py-4 text-lg font-extrabold rounded-none pt-[50px] relative">
          {t("friends.title")}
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
            onClick={handleGenerateReferralLink}
            disabled={generatingReferral}
            className="block w-11/12 max-w-full bg-white text-black text-center py-3 mt-4 rounded-xl text-xl font-bold border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generatingReferral ? t("friends.generatingLink") : t("friends.inviteFriend")}
          </button>

          {/* Входящие запросы дружбы */}
          {pendingRequests.length > 0 && (
            <div className="w-11/12 mt-6">
              <h3 className="text-lg font-bold mb-3">{t("friends.incomingRequests")}</h3>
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
                        {t("friends.accept")}
                      </button>
                      <button
                        onClick={() => handleRejectFriend(request.userId)}
                        className="px-3 py-1 bg-red-500 text-white rounded-md text-sm"
                      >
                        {t("friends.reject")}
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
              <h3 className="text-[24px] text-[#424242] font-bold mb-3 text-center font-gill-bold">{t("friends.income")}</h3>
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
              {!error && t("friends.noFriends")}
              {error && <div className="text-red-500">{error}</div>}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Friends;
