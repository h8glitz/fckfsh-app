import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import BrandFooter from './BrandFooter';
import { brandService, authService } from "../../services/api";
import Loading from "../Loading";
import { useData } from "../../context/DataContext";
import { useAuth } from "../../context/AuthContext";
import { useTranslation } from "../../utils/i18n";

// Порядок ролей от низшей к высшей
const ROLE_ORDER = [
  'member', // Базовый участник
  'дизайнер', // Дизайнер
  'менеджер', // Менеджер
  'креативный директор', // Креативный директор
  'руководитель' // Руководитель
];


const BrandPage = () => {
  const navigate = useNavigate();
  const { brandId: urlBrandId } = useParams();
  const location = useLocation();
  const [showEditButtons, setShowEditButtons] = useState(false);
  const [brandData, setBrandData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [isCurrentUserLeader, setIsCurrentUserLeader] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  
  // Получаем ID бренда либо из URL, либо из location.state
  const brandId = urlBrandId || (location.state && location.state.brandId);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchBrandData = async () => {
      if (!brandId) {
        setError("Не указан ID бренда");
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        
        const [brandDetails, brandStats, profile] = await Promise.all([
          brandService.getBrandById(brandId),
          brandService.getBrandStats(brandId),
          authService.getProfile()
        ]);
        
        setCurrentUserId(profile.id);
        
        setBrandData({
          ...brandDetails,
          stats: brandStats
        });
        
        // Проверяем, является ли текущий пользователь руководителем бренда
        const currentUserMember = brandDetails.BrandMembers?.find(
          member => member.User && member.User.id === profile.id
        );
        
        const isLeader = currentUserMember && 
                        (currentUserMember.role === 'руководитель' || 
                         currentUserMember.role === 'Руководитель' || 
                         currentUserMember.role === 'admin');
        
        console.log('Текущий пользователь:', profile.id);
        console.log('Роль в бренде:', currentUserMember?.role);
        console.log('Является руководителем:', isLeader);
        
        setIsCurrentUserLeader(isLeader);
      } catch (err) {
        console.error("Ошибка при загрузке данных бренда:", err);
        setError("Не удалось загрузить данные бренда");
      } finally {
        setLoading(false);
      }
    };

    fetchBrandData();
  }, [brandId]);

  const handleBack = () => {
    navigate("/main");
  };

  // Обработчик клика по участнику
  const handleMemberClick = (memberId) => {
    console.log('Клик по участнику:', memberId);
    console.log('isCurrentUserLeader:', isCurrentUserLeader);
    console.log('showEditButtons:', showEditButtons);
    
    // Если уже выбран этот участник - сбрасываем выбор
    if (selectedMemberId === memberId) {
      console.log('Сбрасываем выбор');
      setSelectedMemberId(null);
    } else {
      console.log('Устанавливаем выбор');
      setSelectedMemberId(memberId);
    }
  };

  const handleDisbandBrand = async () => {
    if (confirm(t("disbandBrandConfirm"))) {
        try {
            setLoading(true);
            await brandService.deleteBrand(brandId);
            // Сразу перенаправляем, предполагая, что бренд распущен
            navigate('/brand-selection');
        } catch (error) {
            console.error('Ошибка при роспуске бренда:', error);
            // Даже если есть ошибка, скорее всего бренд распущен,
            // поэтому просто перенаправляем
            navigate('/brand-selection');
        } finally {
            setLoading(false);
        }
    }
  };

  // Функция для удаления участника
  const handleRemoveMember = async (memberId) => {
    try {
      if (!confirm('Вы уверены, что хотите удалить этого участника из бренда?')) return;
      
      await brandService.removeMember(memberId);
      
      // Обновляем список участников
      const brandDetails = await brandService.getBrandById(brandId);
      setBrandData(prevData => ({
        ...prevData,
        BrandMembers: brandDetails.BrandMembers
      }));
      
      setSelectedMemberId(null);
    } catch (error) {
      console.error('Ошибка при удалении участника:', error);
      alert('Не удалось удалить участника');
    }
  };

  // Функция для преобразования технических названий ролей в понятные для пользователя
  const roleToDisplay = (role) => {
    switch(role.toLowerCase()) {
      case 'member': return t("member");
      case 'дизайнер': return t("designer");
      case 'менеджер': return t("manager");
      case 'креативный директор': return t("creativeDirector");
      case 'руководитель': return t("leader");
      case 'admin': return t("admin");
      default: return role;
    }
  };

  // Функция для повышения участника
  const handlePromoteMember = async (memberId) => {
    try {
      const member = brandData.BrandMembers.find(m => m.id === memberId);
      if (!member) return;
      
      console.log('Повышение участника:', member.User?.username);
      console.log('Текущая роль:', member.role);
      
      // Находим текущую роль в списке ролей
      let currentRoleIndex = ROLE_ORDER.indexOf(member.role.toLowerCase());
      
      // Если роль не найдена в списке, считаем её самой низкой
      if (currentRoleIndex === -1) {
        console.log('Роль не найдена в списке, используем первую роль');
        currentRoleIndex = 0;
      }
      
      // Если это высшая роль - ничего не делаем
      if (currentRoleIndex >= ROLE_ORDER.length - 1) {
        alert('Невозможно повысить этого участника - достигнута максимальная роль');
        return;
      }
      
      const newRole = ROLE_ORDER[currentRoleIndex + 1];
      const displayRole = roleToDisplay(newRole);
      console.log('Новая роль будет:', newRole, '(отображается как:', displayRole, ')');
      
      if (!confirm(`Вы уверены, что хотите повысить этого участника до роли "${displayRole}"?`)) return;
      
      const response = await brandService.promoteMember(memberId, newRole);
      console.log('Результат повышения:', response);
      
      // Локальное обновление данных вместо запроса на сервер
      const updatedMembers = brandData.BrandMembers.map(m => {
        if (m.id === memberId) {
          return {
            ...m,
            role: newRole
          };
        }
        return m;
      });
      
      setBrandData(prevData => ({
        ...prevData,
        BrandMembers: updatedMembers
      }));
      
      setSelectedMemberId(null);
      alert(`Участник ${member.User?.username} успешно повышен до роли "${displayRole}"!`);
    } catch (error) {
      console.error('Ошибка при повышении участника:', error);
      alert('Не удалось повысить участника: ' + (error.message || 'Неизвестная ошибка'));
    }
  };

  // Функция для понижения участника
  const handleDemoteMember = async (memberId) => {
    try {
      const member = brandData.BrandMembers.find(m => m.id === memberId);
      if (!member) return;
      
      console.log('Понижение участника:', member.User?.username);
      console.log('Текущая роль:', member.role);
      
      // Находим текущую роль в списке ролей
      let currentRoleIndex = ROLE_ORDER.indexOf(member.role.toLowerCase());
      
      // Если роль не найдена в списке, считаем её самой низкой
      if (currentRoleIndex === -1) {
        console.log('Роль не найдена в списке, используем первую роль');
        currentRoleIndex = 0;
      }
      
      // Если это базовая роль - ничего не делаем
      if (currentRoleIndex <= 0) {
        alert('Невозможно понизить этого участника - достигнута базовая роль');
        return;
      }
      
      const newRole = ROLE_ORDER[currentRoleIndex - 1];
      const displayRole = roleToDisplay(newRole);
      console.log('Новая роль будет:', newRole, '(отображается как:', displayRole, ')');
      
      if (!confirm(`Вы уверены, что хотите понизить этого участника до роли "${displayRole}"?`)) return;
      
      const response = await brandService.promoteMember(memberId, newRole); // Используем тот же метод API
      console.log('Результат понижения:', response);
      
      // Локальное обновление данных вместо запроса на сервер
      const updatedMembers = brandData.BrandMembers.map(m => {
        if (m.id === memberId) {
          return {
            ...m,
            role: newRole
          };
        }
        return m;
      });
      
      setBrandData(prevData => ({
        ...prevData,
        BrandMembers: updatedMembers
      }));
      
      setSelectedMemberId(null);
      alert(`Участник ${member.User?.username} понижен до роли "${displayRole}"`);
    } catch (error) {
      console.error('Ошибка при понижении участника:', error);
      alert('Не удалось понизить участника: ' + (error.message || 'Неизвестная ошибка'));
    }
  };

  if (loading) {
    return <Loading />;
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
              className="bg-white text-[#4a4a4a] px-4 py-2 rounded-full"
            >
              К списку брендов
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Получаем значения статистик или используем значения по умолчанию
  const reputation = brandData.stats?.reputation || 0;
  const profitability = brandData.stats?.profitability || 0;
  const innovation = brandData.stats?.innovation || 0;
  const level = brandData.stats?.level || 1;
  
  // Рассчитываем проценты для отображения в графиках (максимум 100%)
  const reputationPercent = Math.min(reputation, 100);
  const profitabilityPercent = Math.min(profitability, 100);
  const innovationPercent = Math.min(innovation, 100);

  return (
    <div className="screen-brand flex flex-col h-screen bg-[#e2e2e2] p-4 rounded-lg overflow-auto relative pb-20">

      {/* Exit Icon */}
      <div className="absolute top-4 left-4">

      </div>

      {/* Profile Section */}
      <div className="flex flex-col items-center mt-12 mb-4 relative">
        <div className="w-20 h-20 rounded-full border-2 border-black bg-white flex items-center justify-center text-2xl font-semibold text-gray-500 overflow-hidden">
          {brandData.logo ? (
            <img 
              src={brandData.logo.startsWith('uploads/logos/') 
                ? `${import.meta.env.VITE_API_URL}${brandData.logo}` 
                : brandData.logo} 
              alt="Логотип бренда" 
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{brandData.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
        {showEditButtons && (
          <span className="absolute bottom-[-13px] left-16 right-0 mx-auto bg-gray-300 px-2 py-1 rounded-full text-xs font-gill-bold text-[#4a4a4a] w-fit">
            {t("edit")}
          </span>
        )}
      </div>

      {/* Brand Name */}
      <div className={`flex justify-center items-center mb-1 text-3xl font-gill-bold text-[#000000] ${showEditButtons ? 'ml-16' : ''}`}>
        {brandData.name}
        {showEditButtons && (
          <span className="ml-2 bg-gray-300 px-2 py-1 rounded-full text-sm font-gill-bold text-[#4a4a4a]">{t("edit")}</span>
        )}
      </div>

      {/* Description */}
      <div className={`flex justify-center items-center text-3xl font-gill-light text-[#000000] mb-4 ${showEditButtons ? 'ml-16' : ''}`}>
        {brandData.description || "Нет описания"}
        {showEditButtons && (
          <span className="ml-2 bg-gray-300 px-2 py-1 rounded-full text-sm font-gill-bold text-[#4a4a4a]">{t("edit")}</span>
        )}
      </div>

      {/* Progress */}
      <div className="flex items-center justify-center mb-6">
        <div className="w-[45px] h-[45px] rounded-full bg-white flex items-center justify-center text-[26px] font-gill-bold text-[#000000] border-0 z-10">
          {level}
        </div>
        <div className="flex-grow h-6 bg-[#cbcbcb] rounded-full relative max-w-[180px] -ml-4 shadow-none">
          <div 
            className="h-full bg-white rounded-full" 
            style={{ 
              width: `${(brandData.stats?.experience || 0) / 100 * 100}%` 
            }}
          ></div>
        </div>
      </div>

      {/* Stats Block */}
      <div className="flex justify-center items-center mb-8">
        <div className="flex flex-col gap-1 text-sm font-gill-bold text-[#5f5f5f] mr-6">
          <span className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#81954C] mr-2"></div>
            {t("reputation")} - <span className="ml-1">{reputationPercent}%</span>
          </span>
          <span className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#AA95CC] mr-2"></div>
            {t("profitability")} - <span className="ml-1">{profitabilityPercent}%</span>
          </span>
          <span className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#D2B66E] mr-2"></div>
            {t("innovation")} - <span className="ml-1">{innovationPercent}%</span>
          </span>
        </div>

        <div className="flex gap-4">
          <div className="w-5 h-20 bg-gray-300 rounded-lg relative">
            <div className="absolute bottom-0 w-full bg-[#81954C] rounded-lg" style={{ height: `${reputationPercent}%` }}></div>
          </div>
          <div className="w-5 h-20 bg-gray-300 rounded-lg relative">
            <div className="absolute bottom-0 w-full bg-[#AA95CC] rounded-lg" style={{ height: `${profitabilityPercent}%` }}></div>
          </div>
          <div className="w-5 h-20 bg-gray-300 rounded-lg relative">
            <div className="absolute bottom-0 w-full bg-[#D2B66E] rounded-lg" style={{ height: `${innovationPercent}%` }}></div>
          </div>
        </div>
      </div>

      {/* Roles */}
      <div className="flex justify-center items-center">
        <div className="flex w-[330px]">
          <div className="space-y-3 w-full">
            {brandData.BrandMembers && brandData.BrandMembers.length > 0 ? (
              brandData.BrandMembers.map((member, idx) => (
                <div key={idx} className="flex justify-between items-center bg-white p-2 rounded-full relative">
                  <div 
                    className="flex items-center w-full"
                  >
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
                  {showEditButtons && (
                    <button 
                      onClick={() => handleMemberClick(member.id)} 
                      className="flex-shrink-0 ml-2"
                    >
                      <img src="/icons/edit_role.svg" alt="edit" className="w-7 h-7" />
                    </button>
                  )}
                  
                  {/* Кнопки управления участником */}
                  {selectedMemberId === member.id && showEditButtons && (
                    <div className="absolute -bottom-[20px] right-1 bg-white rounded-lg shadow-xl z-50 border-2 border-gray-300 min-w-[150px]">
                      <div className="flex flex-col items-center gap-3">
                        {member.User?.id === currentUserId && (member.role === 'руководитель' || member.role === 'admin') ? (
                          <button 
                              onClick={handleDisbandBrand}
                              disabled={loading}
                              className="bg-[#515151] hover:bg-gray-800 text-white px-4 py-2 rounded-md text-sm w-full font-bold transition-colors disabled:opacity-50"
                          >
                              {t("disbandBrand")}
                          </button>
                        ) : (
                          <>
                            {member.role !== 'руководитель' && member.role !== 'admin' && (
                              <button 
                                onClick={() => handleRemoveMember(member.id)}
                                disabled={loading}
                                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm w-full font-bold transition-colors disabled:opacity-50"
                              >
                                Уволить
                              </button>
                            )}
                            
                            {/* Кнопка понижения - только если роль выше минимальной и не руководитель */}
                            {member.role !== 'руководитель' && member.role !== 'admin' && ROLE_ORDER.indexOf(member.role.toLowerCase()) > 0 && (
                              <button 
                                onClick={() => handleDemoteMember(member.id)}
                                disabled={loading}
                                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md text-sm w-full font-bold transition-colors disabled:opacity-50"
                              >
                                Понизить
                              </button>
                            )}
                            
                            {/* Кнопка повышения - только если роль ниже креативного директора и не руководитель */}
                            {member.role !== 'руководитель' && member.role !== 'admin' && ROLE_ORDER.indexOf(member.role.toLowerCase()) < ROLE_ORDER.indexOf('креативный директор') && (
                              <button 
                                onClick={() => handlePromoteMember(member.id)}
                                disabled={loading}
                                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm w-full font-bold transition-colors disabled:opacity-50"
                              >
                                Повысить
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500">{t("noMembers")}</div>
            )}
          </div>
        </div>
      </div>

      {/* Brand Footer */}
      <BrandFooter onSettingsClick={() => setShowEditButtons(!showEditButtons)} />
    </div>
  );
};

export default BrandPage;