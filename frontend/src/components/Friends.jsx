import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { authService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useTranslation } from "../utils/i18n";

const Friends = () => {
  const { user } = useAuth();
  const { getFriends, getCachedData, isLoading, updateCacheData } = useData();
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [error, setError] = useState(null);
  const [generatingReferral, setGeneratingReferral] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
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
        setError("errorLoading");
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
      setError("errorRefresh");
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
      
      const tg = window.Telegram?.WebApp;
      
      // Проверяем доступность API буфера обмена
      const clipboardAvailable = navigator.clipboard && typeof navigator.clipboard.writeText === 'function';
      
      if (clipboardAvailable) {
        try {
          // Пробуем использовать стандартный API буфера обмена
          await navigator.clipboard.writeText(response.referralLink);
          
          if (tg && tg.showAlert) {
            tg.showAlert("Реферальная ссылка скопирована в буфер обмена!");
          } else {
            alert("Реферальная ссылка скопирована в буфер обмена!");
          }
        } catch (clipboardErr) {
          console.error("Ошибка при копировании в буфер обмена:", clipboardErr);
          
          // Если не удалось скопировать, показываем модальное окно с кнопками
          if (tg) {
            try {
              // Показываем модальное окно с несколькими кнопками
              tg.showPopup({
                title: "Пригласите друга",
                message: "Поделитесь ссылкой с друзьями и получайте бонусы за их активность!",
                buttons: [
                  { id: "share", type: "default", text: "Поделиться в Telegram" },
                  { id: "copy", type: "default", text: "Копировать ссылку" }
                ]
              }, (buttonId) => {
                if (buttonId === "share") {
                  // Открываем стандартный диалог шаринга Telegram
                  window.location.href = `https://t.me/share/url?url=${encodeURIComponent(response.referralLink)}&text=${encodeURIComponent('Присоединяйся ко мне в FCK Fashion!')}`;
                } else if (buttonId === "copy") {
                  // Пытаемся скопировать текст еще раз
                  const textArea = document.createElement("textarea");
                  textArea.value = response.referralLink;
                  document.body.appendChild(textArea);
                  textArea.focus();
                  textArea.select();
                  try {
                    document.execCommand('copy');
                    tg.showAlert("Ссылка скопирована!");
                  } catch (e) {
                    tg.showAlert("Не удалось скопировать ссылку.");
                  }
                  document.body.removeChild(textArea);
                }
              });
            } catch (tgErr) {
              console.error("Ошибка при использовании Telegram API:", tgErr);
              alert("Не удалось создать реферальную ссылку");
            }
          } else {
            alert("Не удалось скопировать реферальную ссылку");
          }
        }
      } else {
        // Если API буфера обмена недоступен
        if (tg) {
          try {
            // Показываем модальное окно с несколькими кнопками
            tg.showPopup({
              title: "Пригласите друга",
              message: "Поделитесь ссылкой с друзьями и получайте бонусы за их активность!",
              buttons: [
                { id: "share", type: "default", text: "Поделиться в Telegram" },
                { id: "copy", type: "default", text: "Копировать ссылку" }
              ]
            }, (buttonId) => {
              if (buttonId === "share") {
                // Открываем стандартный диалог шаринга Telegram
                window.location.href = `https://t.me/share/url?url=${encodeURIComponent(response.referralLink)}&text=${encodeURIComponent('Присоединяйся ко мне в FCK Fashion!')}`;
              } else if (buttonId === "copy") {
                // Пытаемся скопировать текст через альтернативный метод
                const textArea = document.createElement("textarea");
                textArea.value = response.referralLink;
                document.body.appendChild(textArea);
                textArea.focus();
                textArea.select();
                try {
                  document.execCommand('copy');
                  tg.showAlert("Ссылка скопирована!");
                } catch (e) {
                  tg.showAlert("Не удалось скопировать ссылку.");
                }
                document.body.removeChild(textArea);
              }
            });
          } catch (tgErr) {
            console.error("Ошибка при использовании Telegram API:", tgErr);
            alert("Не удалось создать реферальную ссылку");
          }
        } else {
          alert("Не удалось создать реферальную ссылку");
        }
      }
    } catch (err) {
      console.error("Ошибка при генерации реферальной ссылки:", err);
      const tg = window.Telegram?.WebApp;
      if (tg && tg.showAlert) {
        tg.showAlert("Не удалось создать реферальную ссылку");
      } else {
        alert("Не удалось создать реферальную ссылку");
      }
    } finally {
      setGeneratingReferral(false);
    }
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
            onClick={handleGenerateReferralLink}
            disabled={generatingReferral}
            className="block w-11/12 max-w-full bg-white text-black text-center py-3 mt-4 rounded-xl text-xl font-bold border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {generatingReferral ? t("generatingLink") : t("inviteFriend")}
          </button>

          {/* Входящие запросы дружбы */}
          {pendingRequests.length > 0 && (
            <div className="w-11/12 mt-6">
              <h3 className="text-lg font-bold mb-3">{t("incomingRequests")}</h3>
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
                        {t("accept")}
                      </button>
                      <button
                        onClick={() => handleRejectFriend(request.userId)}
                        className="px-3 py-1 bg-red-500 text-white rounded-md text-sm"
                      >
                        {t("reject")}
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
              <h3 className="text-[24px] text-[#424242] font-bold mb-3 text-center font-gill-bold">{t("income")}</h3>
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
                        <div className="text-sm text-green-600">
                          {friend.isReferral ? t("referral") : t("friend")}
                        </div>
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
              {error && <div className="text-red-500">{t(error)}</div>}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default Friends;
