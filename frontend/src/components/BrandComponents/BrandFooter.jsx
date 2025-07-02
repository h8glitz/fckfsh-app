import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { brandService } from "../../services/api";

const brandFooterItems = [
  { name: "Заявки", icon: "/icons/brand-invite.svg", page: "brand-invites" },
  { name: "Бренды", icon: "/icons/brands.svg", page: "brand" },
  { name: "Мини-игры", icon: "/icons/brand-games.svg", page: "minigames" },
  { name: "Настройки", icon: "/icons/settings.svg", page: "brand-settings" },
];

const BrandFooter = ({ onSettingsClick }) => {
  const { brandId } = useParams();
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(false);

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

  const handleItemClick = (item) => {
    if (item.page === "brand-settings") {
      // Проверяем, имеет ли пользователь права руководителя
      if (userRole === 'руководитель' || userRole === 'admin') {
        onSettingsClick();
      } else {
        alert('Только руководитель бренда может изменять настройки');
      }
    } else if (item.page === "brand") {
      // При нажатии на домик перенаправляем на текущую страницу бренда
      if (brandId) {
        // Перезагружаем текущую страницу бренда
        navigate(`/brand/${brandId}`, { replace: true });
      } else {
        // Если ID бренда отсутствует, перенаправляем на страницу первого бренда пользователя
        brandService.getUserBrands()
          .then(brands => {
            if (brands && brands.length > 0) {
              navigate(`/brand/${brands[0].id}`);
            } else {
              navigate('/brand-selection');
            }
          })
          .catch(err => {
            console.error('Ошибка при получении брендов:', err);
            navigate('/brand-selection');
          });
      }
    }
  };

  // Определяем, доступны ли настройки для текущего пользователя
  const canAccessSettings = userRole === 'руководитель' || userRole === 'admin';

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-black flex justify-around items-center h-[88px] py-4 shadow-inner rounded-t-3xl z-50">
      {brandFooterItems.map((item) => {
        // Формируем правильный URL с учетом текущего brandId
        let url = "#";
        if (item.page !== "brand-settings") {
          if (item.page === "brand") {
            url = brandId ? `/brand/${brandId}` : "/brand-selection";
          } else if (item.page === "brand-invites" || item.page === "minigames") {
            // Для страниц, связанных с брендом, добавляем ID бренда в путь, если он есть
            if (item.page === "brand-invites" && brandId) {
              url = `/brand-invites/${brandId}`;
            } else if (brandId) {
              url = `/${item.page}?brandId=${brandId}`;
            } else {
              url = `/${item.page}`;
            }
          } else {
            url = `/${item.page}`;
          }
        }
        
        return (
          <Link
            key={item.page}
            to={url}
            className={`flex flex-col items-center ${
              item.page === "brand-settings" && !canAccessSettings 
              ? "text-gray-600" : "text-white"
            }`}
            onClick={(e) => {
              if (item.page === "brand-settings" || 
                 (item.page === "brand" && !brandId)) {
                e.preventDefault();
                handleItemClick(item);
              }
            }}
          >
            <div className="icon-container w-[50px] h-[50px] flex justify-center items-center">
              <img 
                src={item.icon} 
                alt={item.name} 
                className={`w-[32px] h-[32px] object-contain ${
                  item.page === "brand-settings" && !canAccessSettings 
                  ? "opacity-50" : "opacity-100"
                }`} 
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default BrandFooter;
