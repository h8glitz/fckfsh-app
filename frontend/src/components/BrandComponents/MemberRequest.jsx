import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import BrandFooter from './BrandFooter';
import { brandService } from "../../services/api";
import Loading from "../Loading";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "../../utils/i18n";

export default function RequestsInterface() {
  const navigate = useNavigate();
  const location = useLocation();
  const { brandId: urlBrandId } = useParams() || {};
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [referralLink, setReferralLink] = useState("");
  const [selectedRole, setSelectedRole] = useState("member");
  const [userRole, setUserRole] = useState(null);
  const { t } = useTranslation();

  // Получаем ID бренда из разных источников
  const urlParams = new URLSearchParams(location.search);
  const queryBrandId = urlParams.get('brandId');
  const brandId = urlBrandId || queryBrandId || (location.state && location.state.brandId);
  
  useEffect(() => {
    const checkUserPermission = async () => {
      if (!brandId) {
        setError("Не указан ID бренда");
        setLoading(false);
        return;
      }
      
      try {
        // Получаем бренды пользователя
        const userBrands = await brandService.getUserBrands();
        
        // Ищем текущий бренд среди брендов пользователя
        const currentBrand = userBrands.find(b => b.id.toString() === brandId.toString());
        
        if (!currentBrand) {
          setError("У вас нет доступа к этому бренду");
          setLoading(false);
          return;
        }
        
        // Проверяем роль пользователя
        const role = currentBrand.role;
        setUserRole(role);
        
        // Если пользователь не руководитель и не админ
        if (role !== 'руководитель' && role !== 'admin') {
          // Перенаправляем пользователя на страницу бренда
          navigate(`/brand/${brandId}`);
          return;
        }

        // Если все проверки пройдены, загружаем заявки
        fetchBrandRequests();
      } catch (err) {
        console.error("Ошибка при проверке прав доступа:", err);
        setError("Ошибка при проверке прав доступа");
        setLoading(false);
      }
    };

    checkUserPermission();
  }, [brandId, navigate]);

  const fetchBrandRequests = async () => {
    if (!brandId) {
      setError("Не указан ID бренда");
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      // Получаем заявки для бренда
      const invitesData = await brandService.getBrandInvites(brandId);
      
      // Фильтруем только заявки со статусом 'pending'
      const pendingRequests = invitesData
        .filter(invite => invite.status === 'pending')
        .map(invite => ({
          id: invite.id,
          userId: invite.user?.id || invite.userId,
          username: invite.user?.username || "Пользователь",
          level: invite.user?.level || 1,
          avatar: invite.user?.avatar || null
        }));
      
      setRequests(pendingRequests);
      setLoading(false);
    } catch (err) {
      console.error("Ошибка при загрузке заявок:", err);
      setError("Не удалось загрузить заявки");
      setLoading(false);
    }
  };

  const handleApprove = async (inviteId) => {
    try {
      setLoading(true);
      await brandService.approveMemberRequest(inviteId);
      // Обновляем список заявок, удаляя принятую
      setRequests(requests.filter(req => req.id !== inviteId));
      setLoading(false);
    } catch (err) {
      console.error(`Ошибка при одобрении заявки ${inviteId}:`, err);
      setError("Не удалось одобрить заявку");
      setLoading(false);
    }
  };

  const handleReject = async (inviteId) => {
    try {
      setLoading(true);
      await brandService.rejectMemberRequest(inviteId);
      // Обновляем список заявок, удаляя отклоненную
      setRequests(requests.filter(req => req.id !== inviteId));
      setLoading(false);
    } catch (err) {
      console.error(`Ошибка при отклонении заявки ${inviteId}:`, err);
      setError("Не удалось отклонить заявку");
      setLoading(false);
    }
  };

  const handleGenerateReferralLink = async () => {
    if (!brandId) {
      setError("Не указан ID бренда");
      return;
    }
    
    try {
      setLoading(true);
      const response = await brandService.generateBrandReferralLink(brandId, selectedRole);
      
      // Генерируем уникальную ссылку для Telegram
      // Создаем ссылку с параметрами для Telegram WebApp
      const baseUrl = window.location.origin;
      // Добавляем временную метку и случайное число для уникальности
      const uniqueCode = response.referralCode;
      const telegramLink = `https://t.me/fckfashionbot/app?startapp=brand_invite_${uniqueCode}`;
      
      setReferralLink(telegramLink);
      setShowReferralModal(true);
      setLoading(false);
    } catch (err) {
      console.error("Ошибка при генерации реферальной ссылки:", err);
      setError("Не удалось создать реферальную ссылку");
      setLoading(false);
    }
  };

  const handleCopyReferralLink = () => {
    const clipboardAvailable = navigator.clipboard && typeof navigator.clipboard.writeText === 'function';
    const tg = window.Telegram?.WebApp;
    
    if (clipboardAvailable) {
      navigator.clipboard.writeText(referralLink)
        .then(() => {
          if (tg && tg.showAlert) {
            tg.showAlert("Ссылка скопирована в буфер обмена!");
          } else {
            alert("Ссылка скопирована в буфер обмена!");
          }
        })
        .catch(err => {
          console.error("Ошибка при копировании ссылки:", err);
          
          // Если стандартное API не сработало, показываем модальное окно с кнопками
          if (tg) {
            try {
              tg.showPopup({
                title: "Пригласите участника",
                message: "Поделитесь ссылкой и пригласите нового участника в ваш бренд!",
                buttons: [
                  { id: "share", type: "default", text: "Поделиться в Telegram" },
                  { id: "copy", type: "default", text: "Копировать ссылку" }
                ]
              }, (buttonId) => {
                if (buttonId === "share") {
                  // Открываем стандартный диалог шаринга Telegram
                  window.location.href = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Присоединяйся к моему бренду в FCK Fashion!')}`;
                } else if (buttonId === "copy") {
                  // Пытаемся скопировать текст через альтернативный метод
                  const textArea = document.createElement("textarea");
                  textArea.value = referralLink;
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
            alert("Не удалось скопировать ссылку");
          }
        });
    } else {
      // Если API буфера обмена недоступен
      if (tg) {
        try {
          tg.showPopup({
            title: "Пригласите участника",
            message: "Поделитесь ссылкой и пригласите нового участника в ваш бренд!",
            buttons: [
              { id: "share", type: "default", text: "Поделиться в Telegram" },
              { id: "copy", type: "default", text: "Копировать ссылку" }
            ]
          }, (buttonId) => {
            if (buttonId === "share") {
              // Открываем стандартный диалог шаринга Telegram
              window.location.href = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Присоединяйся к моему бренду в FCK Fashion!')}`;
            } else if (buttonId === "copy") {
              // Пытаемся скопировать текст через альтернативный метод
              const textArea = document.createElement("textarea");
              textArea.value = referralLink;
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
  };

  const handleShareInTelegram = () => {
    const tg = window.Telegram?.WebApp;
    
    if (tg) {
      try {
        // Используем прямую ссылку для шаринга
        window.location.href = `https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Присоединяйся к моему бренду в FCK Fashion!')}`;
      } catch (error) {
        console.error('Ошибка при открытии ссылки для шаринга:', error);
        
        // Запасной вариант - показываем сообщение
        if (tg.showPopup) {
          tg.showPopup({
            title: "Не удалось поделиться",
            message: "Попробуйте скопировать ссылку и отправить её вручную",
            buttons: [{ type: "ok" }]
          });
        } else {
          alert("Не удалось поделиться ссылкой");
        }
      }
    } else {
      // Для тестирования в браузере или если WebApp недоступен
      window.open(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Присоединяйся к моему бренду в FCK Fashion!')}`, '_blank');
    }
  };

  const handleBack = () => {
    navigate(`/brand/${brandId}`);
  };

  if (loading) return <Loading onLoadingComplete={() => setLoading(false)} />;

  return (
    <div className="min-h-screen overflow-hidden relative px-8 py-6">
      {/* Кнопка назад */}

      
      <div className="max-w-md mx-auto pt-6">
        <h1 className="text-2xl font-bold mb-6 text-center">{t("requests")}</h1>

        {error ? (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
            {error}
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-3">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-full py-2 px-4 flex items-center justify-between mb-3 shadow-sm"
              >
                <div className="flex items-center">
                  <div className="bg-gray-600 rounded-full w-12 h-12 flex items-center justify-center mr-3 overflow-hidden">
                    {request.avatar ? (
                      <img 
                        src={request.avatar.startsWith('/avatars/') 
                          ? `${import.meta.env.VITE_API_URL}${request.avatar}` 
                          : request.avatar} 
                        alt={`${request.username} avatar`} 
                        className="w-full h-full object-cover rounded-full" 
                      />
                    ) : (
                      <span className="text-white text-lg">{request.username.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{request.username}</p>
                    <div className="bg-[#898989] rounded-full px-2 py-0.5 inline-block">
                      <span className="text-[12px] text-white">{request.level} ур.</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleApprove(request.id)}
                    className="text-gray-600 hover:text-green-600"
                  >
                    ✓
                  </button>
                  <button
                    onClick={() => handleReject(request.id)}
                    className="text-gray-600 hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-8">{t("noRequests")}</div>
        )}

        <div className="absolute bottom-24 left-0 right-0 px-8">
          {/* <button
            onClick={handleGenerateReferralLink}
            className="bg-white text-black  mb-8 py-4 px-6 rounded-full w-full font-bold text-lg shadow-md hover:bg-gray-50 transition-colors block text-center"
          >
            Пригласить участника
          </button> */}
        </div>
      </div>
      <BrandFooter onSettingsClick={() => console.log("Settings clicked")} />

      {/* Модальное окно с реферальной ссылкой */}
      {showReferralModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-bold mb-4">Пригласите участника в бренд</h3>
            
            {/* Выбор роли */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Роль нового участника:
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="member">Участник</option>
                <option value="дизайнер">Дизайнер</option>
                <option value="менеджер">Менеджер</option>
                <option value="креативный директор">Креативный директор</option>
              </select>
            </div>
            
            <div className="border border-gray-300 rounded-lg p-3 mb-4 bg-gray-50 text-center">
              <p className="text-sm font-medium">
                Поделитесь ссылкой и пригласите нового участника в ваш бренд!
              </p>
            </div>
            
            <div className="flex flex-col space-y-3">
              <button
                onClick={handleCopyReferralLink}
                className="bg-gray-800 text-white rounded-full py-2"
              >
                Копировать ссылку
              </button>
              <button
                onClick={handleShareInTelegram}
                className="bg-[#0088cc] text-white rounded-full py-2"
              >
                Поделиться в Telegram
              </button>
              <button
                onClick={() => setShowReferralModal(false)}
                className="border border-gray-300 rounded-full py-2"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
