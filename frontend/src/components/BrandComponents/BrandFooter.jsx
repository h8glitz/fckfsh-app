import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { brandService } from "../../services/api";
import { useTranslation } from "../../utils/i18n";

const BrandFooter = ({ onSettingsClick }) => {
  const { t } = useTranslation();
  const { brandId } = useParams();
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(false);

  // Get translation keys for footer items
  const brandFooterItems = [
    { name: t("games.requests.title"), icon: "/icons/brand-invite.svg", page: "brand-invites" },
    { name: t("brands.title"), icon: "/icons/brands.svg", page: "brand" },
    { name: t("games.miniGames.title"), icon: "/icons/brand-games.svg", page: "minigames" },
    { name: "Настройки", icon: "/icons/settings.svg", page: "brand-settings" },
  ];

  // Получаем роль пользователя в текущем бренде при загрузке компонента
  useEffect(() => {
    const fetchUserBrandRole = async () => {
      if (!brandId) return;
      
      try {
        setLoading(true);
        // Получаем бренды пользователя
        const userBrands = await brandService.getUserBrands();
        
        // Находим текущий бренд среди брендов пользователя
        const currentBrand = userBrands.find(brand => brand.id.toString() === brandId.toString());
        
        // Если нашли бренд, сохраняем роль пользователя
        if (currentBrand) {
          setUserRole(currentBrand.role);
        }
      } catch (err) {
        console.error("Ошибка при получении роли пользователя:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserBrandRole();
  }, [brandId]);

  // Обработчик клика по элементу футера
  const handleFooterItemClick = (page) => {
    if (page === "brand-settings") {
      // Вызываем колбэк для настроек
      if (onSettingsClick) onSettingsClick();
    } else if (page === "brand") {
      // Переходим на страницу бренда
      navigate(`/brand/${brandId}`);
    } else if (page === "brand-invites") {
      // Переходим на страницу заявок
      navigate(`/brand-invites/${brandId}`);
    } else if (page === "minigames") {
      // Переходим на страницу мини-игр
      navigate(`/minigames?brandId=${brandId}`);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black text-white py-2 flex justify-around items-center">
      {brandFooterItems.map((item, index) => (
        <div 
          key={index}
          className="flex flex-col items-center cursor-pointer"
          onClick={() => handleFooterItemClick(item.page)}
        >
          <img src={item.icon} alt={item.name} className="w-6 h-6 mb-1" />
        </div>
      ))}
    </div>
  );
};

export default BrandFooter;
