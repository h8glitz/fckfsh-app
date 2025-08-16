import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { brandService } from "../../services/api";
import Loading from "../Loading";

// Добавляем стили для анимации уведомления
const notificationStyles = `
@keyframes fadeIn {
  from { opacity: 0; transform: translate(-50%, -20px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

@keyframes fadeOut {
  from { opacity: 1; transform: translate(-50%, 0); }
  to { opacity: 0; transform: translate(-50%, -20px); }
}

.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}

.animate-fade-out {
  animation: fadeOut 0.3s ease-in forwards;
}
`;

const BrandSelected = () => {
  const navigate = useNavigate();
  const { brandId: urlBrandId } = useParams();
  const location = useLocation();
  const [brandData, setBrandData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestSending, setRequestSending] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  
  // Получаем ID бренда либо из URL, либо из location.state
  const brandId = urlBrandId || (location.state && location.state.brand && location.state.brand.id);

  useEffect(() => {
    const fetchBrandData = async () => {
      if (!brandId) {
        setError("Не указан ID бренда");
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        
        // Сначала проверяем, не состоит ли пользователь уже в этом бренде
        const userBrands = await brandService.getUserBrands();
        const isMember = userBrands.some(brand => brand.id.toString() === brandId.toString());
        
        if (isMember) {
          // Если пользователь уже член бренда, перенаправляем на страницу бренда
          navigate(`/brand/${brandId}`);
          return;
        }
        
        // Проверяем, есть ли уже отправленная заявка
        const requestStatus = await brandService.checkBrandRequestStatus(brandId);
        setRequestSent(requestStatus.hasActiveRequest);
        
        // Получаем данные о бренде
        const brandDetails = await brandService.getBrandById(brandId);
        // Получаем статистику бренда
        const brandStats = await brandService.getBrandStats(brandId);
        // Получаем уровни участников бренда
        const memberLevels = await brandService.getBrandMemberLevels(brandId);
        // Слияние уровней в данные участников
        const membersWithLevels = (brandDetails.BrandMembers || []).map(member => {
          const lvlInfo = memberLevels.find(l => l.userId === member.userId);
          const level = lvlInfo?.level ?? member.User?.level ?? 1;
          return {
            ...member,
            User: {
              ...member.User,
              level
            }
          };
        });
        setBrandData({
          ...brandDetails,
          stats: brandStats,
          BrandMembers: membersWithLevels
        });
      } catch (err) {
        console.error("Ошибка при загрузке данных бренда:", err);
        setError("Не удалось загрузить данные бренда");
      } finally {
        setLoading(false);
      }
    };

    fetchBrandData();
  }, [brandId, navigate]);

  const handleBack = () => {
    navigate("/brand-selection");
  };

  const handleSubmitRequest = async () => {
    if (!brandId) {
      setError("Не указан ID бренда");
      return;
    }

    try {
      setRequestSending(true);
      
      // Отправляем запрос на вступление в бренд
      await brandService.requestJoinBrand(brandId);
      
      // Показываем успешное сообщение
      setRequestSent(true);
      setSubmitSuccess(true);
      
      // Скрываем сообщение об успехе через 3 секунды
      setTimeout(() => {
        setSubmitSuccess(false);
      }, 3000);
    } catch (err) {
      console.error("Ошибка при отправке заявки:", err);
      setError("Не удалось отправить заявку на вступление в бренд");
    } finally {
      setRequestSending(false);
    }
  };

  if (loading) {
    return <Loading onLoadingComplete={() => setLoading(false)} />;
  }

  if (error || !brandData) {
    return (
      <div className="screen-brand flex flex-col h-screen bg-[#e2e2e2] p-4 rounded-lg overflow-auto relative pb-20">
        <div className="absolute top-4 left-4">
        </div>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="text-red-600 font-bold mb-2">{error || "Не удалось загрузить данные бренда"}</p>
            <button 
              onClick={() => navigate("/brand-selection")}
              className="bg-white text-gray-600 px-4 py-2 rounded-full"
            >
              К списку брендов
            </button>
          </div>
        </div>
      </div>
    );
  }

  const level = brandData.stats?.level || brandData.level || 1;

  return (
    <div className="screen-brand flex flex-col h-screen bg-[#e2e2e2] p-4 rounded-lg overflow-auto relative pb-20">
      {/* Добавляем стили для анимаций */}
      <style>{notificationStyles}</style>

      {/* Exit Icon */}
      <div className="absolute top-[134px] left-4">

      </div>

      {/* Success Notification */}
      {submitSuccess && (
        <div className="fixed top-10 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-fade-in flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          Заявка успешно отправлена!
        </div>
      )}

      {/* Profile Section */}
      <div className="flex flex-col items-center mt-[120px] mb-4 relative">
        <div className="w-20 h-20 rounded-full border-2 border-black bg-white flex items-center justify-center text-2xl font-semibold text-gray-500 overflow-hidden">
          {brandData.logo ? (
            <img 
              src={brandData.logo.startsWith('uploads/logos/') 
                ? `${import.meta.env.VITE_API_URL}${brandData.logo}` 
                : brandData.logo} 
              alt="Brand avatar" 
              className="w-full h-full object-cover" 
            />
          ) : (
            <span>{brandData.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
      </div>

      {/* Brand Name */}
      <div className="flex justify-center items-center mb-1 text-3xl font-gill-bold">
        {brandData.name}
      </div>

      {/* Description */}
      <div className="flex justify-center items-center text-xl mb-4">
        {brandData.description || "Нет описания"}
      </div>

      {/* Progress and Submit Request Button */}
      <div className="flex items-center justify-center mb-6 w-full">
        <div className="flex items-center">
          <div className="w-[45px] h-[45px] rounded-full bg-white flex items-center justify-center text-xl font-bold text-black border-0 z-10">
            {level}
          </div>
          <div className="h-6 bg-gray-300 rounded-full relative w-[80px] -ml-4 shadow-none">
            <div 
              className="h-full bg-white rounded-full" 
              style={{ width: `${(brandData.stats?.experience || 0) / 100 * 100}%` }}
            ></div>
          </div>
        </div>
        
        {requestSent ? (
          <div className="ml-4 bg-green-600 text-white rounded-full py-2 px-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Заявка отправлена
          </div>
        ) : (
          <button 
            onClick={handleSubmitRequest}
            className="ml-4 bg-[#424242] font-gill-semibold text-white rounded-full py-2 px-4 flex items-center hover:bg-gray-800 transition-colors"
          >
            <img src="/icons/CONVERT.svg" alt="Convert" className="h-4 w-5 mr-2" />
            Подать заявку
          </button>
        )}
      </div>

      {/* Roles */}
      <div className="flex justify-center items-center">
        <div className="flex w-[340px]">
          <div className="space-y-3 w-full">
            {brandData.BrandMembers && brandData.BrandMembers.length > 0 ? (
              brandData.BrandMembers.map((member, idx) => (
                <div key={idx} className="flex justify-between items-center bg-white p-1.5 rounded-full">
                  <div className="flex items-center">
                    <div className="relative w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3 overflow-visible">
                      <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                        {member.User?.avatar ? (
                          <img
                            src={member.User.avatar.startsWith('/avatars/')
                              ? `${import.meta.env.VITE_API_URL}${member.User.avatar}`
                              : member.User.avatar}
                            alt={member.User.username}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-lg">{member.User?.username.charAt(0).toUpperCase() || "?"}</span>
                        )}
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-gray-600 rounded-full flex items-center justify-center text-xs font-gill-bold text-white">{member?.User?.level ?? '1'}</div>
                    </div>
                    <div className="ml-1" >
                      <h3 className="font-gill-bold text-2xl -mt-0.5 ml-1.4">{member.User?.username || "Пользователь"}</h3>
                      <p className="font-gill-bold text-base -mt-2 ml-1.4 text-gray-500">{member.role}</p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500">Нет участников</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandSelected; 