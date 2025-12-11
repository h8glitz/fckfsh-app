import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
// @ts-ignore - temporary until i18n migration
import { useTranslation } from '@/utils/i18n';
import { MenuProps } from '../model/types';
import { ThemeToggle } from '@/shared/ui/theme-toggle/ThemeToggle';

export const Menu: React.FC<MenuProps> = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    const handleBack = () => navigate('/');

    // Показываем кнопку "назад" и настраиваем её
    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, [navigate]);

  // menuItems теперь вычисляется на каждый рендер, чтобы обновляться при смене языка
  const menuItems = [
    {
      title: t('shop.title'),
      description: t('shop.description'),
      icon: '/icons/shop.svg',
      path: '/shop',
    },
    {
      title: t('miniGames'),
      description: t('miniGames.description'),
      icon: '/icons/mini-games.svg',
      path: '/games',
    },
    {
      title: t('exchange.title'),
      description: t('exchange.description'),
      icon: '/icons/trade.svg',
      path: '/exchange',
    },
    {
      title: t('show.title'),
      description: t('show.description'),
      icon: '/icons/display.svg',
      path: '/showlist',
    },

  ];

  const renderCardInnerContent = (item: any, isHovered: boolean) => (
    <>
      <div className="flex flex-col transition-all duration-300 ease-in-out">
        <p className="text-[22px] font-gill-bold text-text-primary transition-colors duration-300 ease-in-out">
          {item.title}
        </p>
        <p className="font-gill-light text-text-secondary transition-colors duration-300 ease-in-out">
          {item.description}
        </p>
      </div>
      <div
        className={`w-[40px] h-[40px] flex items-center justify-center transition-transform duration-300 ease-in-out ${isHovered ? 'scale-110' : ''}`}
      >
        <img src={item.icon} alt={item.title} className="w-full h-full object-contain" />
      </div>
    </>
  );

  const commonCardClasses =
    'w-full bg-ui-card-bg rounded-2xl flex items-center justify-between px-6 py-5 transition-all duration-300 ease-in-out gap-5';

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-ui-page-bg gap-8 px-4">
      <div className="w-full max-w-[600px] flex flex-col items-center gap-8">
        {menuItems.map((item, index) => {
          const isHovered = hoveredIndex === index;
          const cardStyle = isHovered ? 'bg-ui-card-hover shadow-lg -translate-y-1' : 'bg-ui-card-bg';

          if (item.path) {
            return (
              <Link
                to={item.path}
                key={index}
                className={`${commonCardClasses} ${cardStyle} no-underline`}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{
                  transform: `translateY(${isHovered ? '-4px' : '0px'})`,
                }}
              >
                {renderCardInnerContent(item, isHovered)}
              </Link>
            );
          }
          return (
            <div
              key={index}
              className={`${commonCardClasses} ${cardStyle}`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              style={{
                transform: `translateY(${isHovered ? '-4px' : '0px'})`,
              }}
            >
              {renderCardInnerContent(item, isHovered)}
            </div>
          );
        })}
      </div>
    </div>
  );
};
