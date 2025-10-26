import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth';
import { NavItem } from '@/shared/ui/NavItem';
import { ActiveIndicator } from '@/shared/ui/ActiveIndicator';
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
  const [userBrand] = useState<any>(null); // TODO: типизировать после entities/brand
  
  // Refs для измерения позиций вкладок
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [itemPositions, setItemPositions] = useState<{ x: number; width: number }[]>([]);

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
      name: t('profile'),
      icon: '/icons/profile.svg',
      page: 'main',
    },
    {
      name: t('brands'),
      icon: '/icons/brands.svg',
      activeIcon: '/icons/brands.svg',
      page: 'brand-selection',
    },
    {
      name: t('news'),
      icon: '/icons/news.svg',
      page: 'news',
    },
    {
      name: t('friends'),
      icon: '/icons/friends.svg',
      page: 'friends',
    },
    {
      name: t('menu'),
      icon: '/icons/menu.svg',
      page: 'menu',
    },
  ];

  // Проверка активного пути
  const isActive = (page: string): boolean => {
    if (page === 'main' && pathname === '/') return true;
    return pathname.includes(`/${page}`);
  };
  
  // Получаем индекс активной вкладки
  const activeIndex = footerItems.findIndex((item) => {
    const isActivePage = isActive(item.page);
    const isActiveBrandPage = item.name === t('brands') && pathname === '/brand';
    return isActivePage || isActiveBrandPage;
  });

  // Измеряем позиции вкладок для ActiveIndicator
  useEffect(() => {
    const measurePositions = () => {
      // Небольшая задержка для корректного измерения после рендера
      const timeoutId = setTimeout(() => {
        const positions = itemRefs.current
          .filter((ref): ref is HTMLAnchorElement => ref !== null)
          .map((ref) => {
            const rect = ref.getBoundingClientRect();
            const parentRect = ref.parentElement?.getBoundingClientRect();
            return {
              x: rect.left - (parentRect?.left ?? 0) + rect.width / 2,
              width: rect.width + 16, // Добавляем padding для кружка
            };
          });
        
        if (positions.length > 0) {
          setItemPositions(positions);
        }
      }, 50);

      return timeoutId;
    };

    const timeoutId = measurePositions();
    window.addEventListener('resize', () => measurePositions());
    
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', () => measurePositions());
    };
  }, [footerItems.length, activeIndex]);

  // Функция для обработки нажатия на пункт меню "Бренды"
  const handleBrandClick = (e: React.MouseEvent) => {
    if (userBrand) {
      e.preventDefault();
      navigate(`/brand/${userBrand.id}`);
    }
  };
  
  // Обработка перетаскивания индикатора
  const handleIndicatorChange = (newIndex: number) => {
    const targetItem = footerItems[newIndex];
    if (targetItem) {
      navigate(`/${targetItem.page}`);
    }
  };

  // Проверяем, нужно ли скрыть футер
  const shouldHideFooter = hiddenRoutes.some(
    (route) => pathname.includes(route) && pathname !== '/brand-selection'
  );

  if (shouldHideFooter) {
    return null;
  }

  return (
    <div className={`fixed bottom-[15px] inset-x-0 z-50 ${className}`}>
      <div className="mx-3">
        {/* Liquid Glass панель в стиле Telegram */}
        <div
          className="relative rounded-[40px] h-[80px] flex justify-evenly items-center px-4"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.25)',
            backdropFilter: 'blur(25px)',
            WebkitBackdropFilter: 'blur(25px)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
          }}
        >
          {/* Draggable Active Indicator */}
          {activeIndex >= 0 && itemPositions.length > 0 && (
            <ActiveIndicator
              activeIndex={activeIndex}
              itemPositions={itemPositions}
              onIndexChange={handleIndicatorChange}
            />
          )}

          {/* Navigation Items */}
          {footerItems.map((item, index) => {
            const isActivePage = isActive(item.page);
            const isActiveBrandPage = item.name === t('brands') && pathname === '/brand';

            return (
              <NavItem
                key={item.page}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                name={item.name}
                icon={item.icon}
                activeIcon={item.activeIcon}
                page={item.page}
                isActive={isActivePage || isActiveBrandPage}
                onClick={item.name === t('brands') ? handleBrandClick : undefined}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
