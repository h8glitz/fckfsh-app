/**
 * BrandFooter Component
 * 
 * Footer navigation for brand pages - shown only for brand members
 */

import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { brandApi } from '../api/brandApi';

interface BrandFooterProps {
  brandId: number;
  onSettingsClick?: () => void;
}

const brandFooterItems = [
  { name: "Заявки", icon: "/icons/brand-invite.svg", page: "brand-invites" },
  { name: "Бренды", icon: "/icons/brands.svg", page: "brand" },
  { name: "Мини-игры", icon: "/icons/brand-games.svg", page: "minigames" },
  { name: "Настройки", icon: "/icons/settings.svg", page: "brand-settings" },
];

export const BrandFooter: React.FC<BrandFooterProps> = ({ brandId, onSettingsClick }) => {
  const navigate = useNavigate();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Получаем роль пользователя в текущем бренде при загрузке компонента
  useEffect(() => {
    const fetchUserBrandRole = async () => {
      if (!brandId) return;
      
      try {
        setLoading(true);
        const userBrands = await brandApi.getUserBrands();
        const currentBrand = userBrands.find(brand => brand.id.toString() === brandId.toString());
        
        if (currentBrand && 'role' in currentBrand) {
          setUserRole((currentBrand as any).role);
        }
      } catch (err) {
        console.error("Ошибка при получении роли пользователя:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserBrandRole();
  }, [brandId]);

  const handleItemClick = (item: typeof brandFooterItems[0]) => {
    if (item.page === "brand-settings") {
      // Проверяем, имеет ли пользователь право руководителя
      if (userRole === 'руководитель' || userRole === 'admin') {
        if (onSettingsClick) {
          onSettingsClick();
        }
      } else {
        alert('Только руководитель бренда может изменять настройки');
      }
    } else if (item.page === "brand") {
      // При нажатии на домик перенаправляем на текущую страницу бренда
      if (brandId) {
        navigate(`/brand/${brandId}`, { replace: true });
      } else {
        brandApi.getUserBrands()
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
