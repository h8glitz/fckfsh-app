import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { NavItem } from '@/shared/ui/NavItem';
// @ts-ignore - временно до миграции
import { useTranslation } from '../../utils/i18n';

export interface FooterProps {
  className?: string;
  hiddenRoutes?: string[];
}

export const Footer: React.FC<FooterProps> = ({
  className = '',
  hiddenRoutes = ['/brand/', '/minigames', '/brand-invites'],
}) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const [userBrand, setUserBrand] = useState<any>(null); // TODO: типизировать после entities/brand

  // Временная заглушка для бренда - будет заменена после создания entities/brand
  useEffect(() => {
    if (isAuthenticated) {
      // TODO: заменить на реальный запрос после создания brandApi
      // const fetchUserBrand = async () => {
      //   try {
      //     const brands = await brandApi.getUserBrands();
      //     if (brands?.length > 0) {
      //       setUserBrand(brands[0]);
      //     }
      //   } catch (error) {
      //     console.error('Ошибка загрузки бренда:', error);
      //   }
      // };
      // fetchUserBrand();
    }
  }, [isAuthenticated]);

  const footerItems = [
    { 
      name: t("profile"), 
      icon: "/icons/profile.svg", 
      page: "main" 
    },
    { 
      name: t("brands"), 
      icon: "/icons/brands.svg", 
      activeIcon: "/icons/brands-active.svg", 
      page: "brand-selection" 
    },
    { 
      name: t("news"), 
      icon: "/icons/news.svg", 
      page: "news" 
    },
    { 
      name: t("menu"), 
      icon: "/icons/menu.svg", 
      page: "menu" 
    },
    { 
      name: t("friends"), 
      icon: "/icons/friends.svg", 
      page: "friends" 
    },
  ];

  // Функция для обработки нажатия на пункт меню "Бренды"
  const handleBrandClick = (e: React.MouseEvent) => {
    if (userBrand) {
      e.preventDefault();
      navigate(`/brand/${userBrand.id}`);
    }
  };

  // Проверка активного пути
  const isActive = (page: string): boolean => {
    if (page === "main" && pathname === "/") return true;
    return pathname.includes(`/${page}`);
  };

  // Проверяем, нужно ли скрыть футер
  const shouldHideFooter = hiddenRoutes.some(route => 
    pathname.includes(route) && pathname !== '/brand-selection'
  );

  if (shouldHideFooter) {
    return null;
  }

  return (
    <div className={`
      fixed bottom-0 left-0 right-0 bg-black 
      flex justify-around items-center py-4 
      shadow-inner rounded-t-3xl z-50
      ${className}
    `}>
      {footerItems.map((item) => {
        const isActivePage = isActive(item.page);
        const isActiveBrandPage = item.name === t("brands") && pathname === "/brand";

        return (
          <NavItem
            key={item.page}
            name={item.name}
            icon={item.icon}
            activeIcon={item.activeIcon}
            page={item.page}
            isActive={isActivePage || isActiveBrandPage}
            onClick={item.name === t("brands") ? handleBrandClick : undefined}
          />
        );
      })}
    </div>
  );
};