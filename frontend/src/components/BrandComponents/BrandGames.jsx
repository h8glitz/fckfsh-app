import React, { useState, useEffect } from "react";
import { UserIcon } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import BrandFooter from './BrandFooter';
import { brandService } from "../../services/api";
import { useTranslation } from "../../utils/i18n";

const roleToDisplay = (role) => {
  if (!role) return 'Не определена';
  switch(role.toLowerCase()) {
    case 'member': return 'Участник';
    case 'дизайнер': return 'Дизайнер';
    case 'менеджер': return 'Менеджер';
    case 'креативный директор': return 'Креативный директор';
    case 'руководитель': return 'Руководитель';
    case 'admin': return 'Администратор';
    default: return role;
  }
};

export default function MiniGamesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const urlParams = new URLSearchParams(location.search);
  const brandId = urlParams.get('brandId');

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!brandId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const userBrands = await brandService.getUserBrands();
        const currentBrand = userBrands.find(brand => brand.id.toString() === brandId);
        if (currentBrand) {
          setUserRole(currentBrand.role);
        }
      } catch (error) {
        console.error("Ошибка при получении роли пользователя:", error);
        setUserRole('Ошибка');
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, [brandId]);

  return (
    <div className="bg-[#e2e2e2] min-h-screen flex flex-col pt-[45px]">
      {/* Заголовок и роль */}
      <div className="p-4">
        <h1 className="text-2xl font-gill-bold text-[#000000] mb-1 text-center">{t("games.miniGames.title")}</h1>
        
        <div className="flex items-center mb-6 justify-center">
          <UserIcon className="w-5 h-5 text-gray-500 mr-2" />
          <p className="text-sm text-[#5f5f5f] font-gill-bold">
            {t("games.miniGames.yourRole", { role: loading ? t("games.miniGames.loading") : roleToDisplay(userRole) })}
          </p>
        </div>
      </div>
      
      {/* Карточка игры - обратите внимание на структуру */}
      <div className="mx-12 bg-gray-300 rounded-3xl overflow-hidden shadow-sm">
        {/* Это серая карточка */}
        <div className="pt-28">
          {/* Это темная полоса с названием и кнопкой */}
          <div className="bg-[#424242] text-white rounded-full flex justify-between items-center p-2">
            <h2 className="font-gill-bold pl-6 text-white">{t("games.miniGames.gameName")}</h2>
            <button 
              className="bg-white text-[#000000] px-6 py-1.5 m-1 rounded-full text-sm font-gill-bold hover:bg-gray-100 transition-colors"
              onClick={() => console.log("Игра запущена!")}
            >
              {t("games.miniGames.play")}
            </button>
          </div>
        </div>
      </div>

      <BrandFooter onSettingsClick={() => console.log("Settings clicked")} />
    </div>
  );
}