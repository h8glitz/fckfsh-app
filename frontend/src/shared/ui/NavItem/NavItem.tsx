import React from 'react';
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

export const NavItem: React.FC<NavItemProps> = ({
  name,
  icon,
  activeIcon,
  page,
  isActive = false,
  onClick,
  className = '',
}) => {
  const iconSrc = isActive && activeIcon ? activeIcon : icon;
  const isNewsItem = name === 'Новости' || name === 'News';

  return (
    <Link
      to={`/${page}`}
      onClick={onClick}
      className={`relative flex flex-col items-center text-white text-xs ${className}`}
    >
      <div
        className={`icon-container flex justify-center items-center transition-all duration-300 ease-in-out ${
          isNewsItem
            ? "bg-white rounded-full p-1 -mt-2 -translate-y-2 outline outline-black outline-[10px]"
            : isActive 
            ? "scale-110 brightness-125"
            : "hover:scale-105 hover:brightness-110"
        }`}
      >
        <img
          src={iconSrc}
          alt={name}
          className={`${
            isNewsItem
              ? "w-10 h-10 brightness-0"
              : "w-8 h-8"
          } transition-transform duration-300 ease-in-out`}
          style={isNewsItem ? { filter: 'brightness(0) saturate(100%)' } : {}}
        />
      </div>
      {isNewsItem && (
        <span className="font-bold text-gray-300">{name}</span>
      )}
    </Link>
  );
};