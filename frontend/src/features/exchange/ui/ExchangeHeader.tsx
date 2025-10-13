// Exchange header component (T029)
import React from 'react';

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
  return (
    <div className="flex justify-between items-center w-full px-4 md:max-w-[500px] absolute top-[20px] left-1/2 transform -translate-x-1/2 pt-[70px] z-10">
      {/* Back button (always visible when in player select mode) */}
      {showPlayerSelect && (
        <button
          onClick={onBackClick}
          className="flex-shrink-0 p-2 hover:bg-gray-100 rounded-full transition-colors"
          aria-label="Back"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      )}
      
      {showPlayerSelect ? (
        /* Search input */
        <div className="flex-grow relative mx-2 max-w-full">
          <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            <img src="/icons/search_player.svg" alt="Search" className="w-5 h-5" />
          </div>
          <input
            type="text"
            className="bg-[#e0e0e0] w-full py-2 pl-12 pr-4 rounded-full text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400"
            placeholder="Введите имя игрока..."
            onChange={(e) => onSearchChange?.(e.target.value)}
            value={searchText}
          />
        </div>
      ) : (
        /* Title */
        <div className="flex-grow text-center text-[28px] font-gill-bold text-black ml-[35px]">
          {title}
        </div>
      )}
      
      {/* Toggle switch (only visible when not in player select mode) */}
      {!showPlayerSelect && (
        <div
          className={`w-10 h-5 rounded-full cursor-pointer transition-colors duration-300 ${
            isTradesEnabled ? "bg-[#4a4a4a]" : "bg-[#bdbdbd]"
          } relative flex-shrink-0`}
          onClick={onToggleExchange}
          role="switch"
          aria-checked={isTradesEnabled}
          aria-label="Toggle trades"
        >
          <div
            className={`w-[18px] h-[18px] bg-white rounded-full absolute top-[1px] transition-all duration-300 shadow-sm ${
              isTradesEnabled ? "left-[20px]" : "left-[2px]"
            }`}
          />
        </div>
      )}
    </div>
  );
};

