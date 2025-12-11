import React, { useState, useEffect } from 'react';

interface BrandSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFilterClick: () => void;
}

export const BrandSearchModal: React.FC<BrandSearchModalProps> = ({
  isOpen,
  onClose,
  onFilterClick,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Search bar - slides from right */}
      <div className={`absolute top-[52px] right-0 left-0 bg-white dark:bg-neutral-900 shadow-lg transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center h-[63px] px-[35px] gap-md">
          {/* Back button */}
          <button onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-black dark:text-white">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          {/* Search input */}
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск брендов..."
              className="w-full bg-neutral-100 dark:bg-neutral-800 rounded-xl px-md py-sm text-black dark:text-white placeholder-neutral-400 focus:outline-none"
              autoFocus
            />
          </div>

          {/* Filter icon */}
          <button onClick={onFilterClick}>
            <img 
              src="/icons/brand_filter.svg" 
              alt="Filter" 
              className="w-[24px] h-[24px]"
            />
          </button>
        </div>

        {/* Search results */}
        {searchQuery && (
          <div className="px-[35px] py-md max-h-[400px] overflow-y-auto">
            <div className="text-neutral-500 text-center py-lg">
              Результатов не найдено
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

