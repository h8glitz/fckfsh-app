// Exchange header component (T029)
import React, { useState, useRef } from 'react';
import { useTheme } from '@/shared/context/ThemeContext';

interface ExchangeHeaderProps {
  showPlayerSelect: boolean;
  isTradesEnabled: boolean;
  searchText?: string;
  onToggleExchange: () => void;
  onBackClick: () => void;
  onSearchChange?: (text: string) => void;
  title?: string;
}

export const ExchangeHeader: React.FC<ExchangeHeaderProps> = ({
  showPlayerSelect,
  isTradesEnabled,
  searchText = '',
  onToggleExchange,
  onBackClick,
  onSearchChange,
  title = 'Обмен',
}) => {
  const { isDark } = useTheme();
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearchFocus = () => {
    setHasInteracted(true);
    setIsSearchExpanded(true);
  };

  const handleSearchBlur = () => {
    if (!searchText) {
      setIsSearchExpanded(false);
    }
  };

  const handleSearchContainerClick = () => {
    if (!isSearchExpanded) {
      setHasInteracted(true);
      setIsSearchExpanded(true);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="flex justify-between items-center w-full px-4 md:max-w-[500px] absolute top-[20px] left-1/2 transform -translate-x-1/2 pt-[70px] z-10">
      {showPlayerSelect ? (
        /* Search input with expand animation */
        <div 
          className={`relative mx-auto ${hasInteracted ? 'transition-all duration-300 ease-in-out' : ''} ${
            isSearchExpanded ? 'w-full max-w-full' : 'w-[140px]'
          }`}
          onClick={handleSearchContainerClick}
        >
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <img src="/icons/search_player.svg" alt="Search" className="w-5 h-5" />
          </div>
          <input
            ref={inputRef}
            type="text"
            className={`bg-ui-divider w-full py-2 pl-12 pr-4 rounded-full text-text-secondary focus:outline-none ${hasInteracted ? 'transition-all duration-300' : ''}`}
            placeholder={isSearchExpanded ? "Введите имя игрока..." : "Поиск"}
            onChange={(e) => onSearchChange?.(e.target.value)}
            onFocus={handleSearchFocus}
            onBlur={handleSearchBlur}
            value={searchText}
          />
        </div>
      ) : (
        <>
          {/* Invisible spacer for balance */}
          <div className="w-[60px] h-[30px] flex-shrink-0"></div>
          
          {/* Title - centered */}
          <div className="flex-grow text-center text-[28px] font-gill-bold text-text-primary">
            {title}
          </div>

          {/* Toggle switch */}
          <div
            className={`w-[60px] h-[30px] rounded-full cursor-pointer transition-colors duration-300 relative flex-shrink-0`}
            style={{ backgroundColor: isTradesEnabled ? '#000000' : '#717171' }}
            onClick={onToggleExchange}
            role="switch"
            aria-checked={isTradesEnabled}
            aria-label="Toggle trades"
          >
            <div
              className={`w-[27px] h-[27px] rounded-full absolute top-[1.5px] transition-all duration-300 shadow-sm ${
                isTradesEnabled ? 'left-[31.5px]' : 'left-[1.5px]'
              }`}
              style={{ backgroundColor: isDark ? '#E6E6E6' : '#FFFFFF' }}
            />
          </div>
        </>
      )}
    </div>
  );
};
