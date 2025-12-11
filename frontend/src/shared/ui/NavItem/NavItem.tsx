import React, { forwardRef } from 'react';
import { Link } from 'react-router-dom';

export interface NavItemProps {
  name: string;
  icon: string;
  activeIcon?: string;
  page: string;
  isActive?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  className?: string;
}

/**
 * NavItem для TabBar в стиле Telegram
 * - Активная вкладка: темная иконка/текст (opacity: 1)
 * - Неактивные вкладки: серые (opacity: 0.6)
 */
export const NavItem = forwardRef<HTMLAnchorElement, NavItemProps>(
  ({ name, icon, activeIcon, page, isActive = false, onClick, className = '' }, ref) => {
    const iconSrc = isActive && activeIcon ? activeIcon : icon;

    return (
      <Link
        ref={ref}
        to={`/${page}`}
        onClick={onClick}
        className={`relative flex flex-col items-center flex-1 z-10 ${className}`}
      >
        <div className="flex flex-col items-center justify-center py-2">
          <img
            src={iconSrc}
            alt={name}
            className={`w-8 h-8 mb-1 transition-opacity duration-200 ${
              isActive
                ? 'opacity-100 invert brightness-0 saturate-100' // Черная иконка для активной
                : 'opacity-60 invert-[32%] brightness-0 saturate-100' // Серая для неактивных
            }`}
          />
          <span
            className={`text-[10px] font-bold whitespace-nowrap transition-opacity duration-200 ${
              isActive
                ? 'text-text-primary opacity-100' // Черный текст для активной
                : 'text-ui-nav-inactive opacity-60' // Серый текст для неактивных
            }`}
          >
            {name}
          </span>
        </div>
      </Link>
    );
  }
);

NavItem.displayName = 'NavItem';
