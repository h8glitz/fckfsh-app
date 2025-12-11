import React, { useState } from 'react';

interface BrandFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BrandFilterModal: React.FC<BrandFilterModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  if (!isOpen) return null;

  const filters = [
    { id: 'all', label: 'Все бренды' },
    { id: 'popular', label: 'Популярные' },
    { id: 'new', label: 'Новые' },
    { id: 'recommended', label: 'Рекомендуемые' },
  ];

  const handleApply = () => {
    // TODO: Apply filters
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Filter panel - slides from bottom */}
      <div className={`relative w-full bg-white dark:bg-neutral-900 rounded-t-3xl transition-transform duration-300 ${isOpen ? 'translate-y-0' : 'translate-y-full'}`}>
        {/* Handle */}
        <div className="flex justify-center pt-md pb-sm">
          <div className="w-[40px] h-[4px] bg-neutral-300 dark:bg-neutral-700 rounded-full" />
        </div>

        {/* Header */}
        <div className="px-[35px] pb-md border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-xl font-gill-bold text-black dark:text-white">
            Фильтры
          </h2>
        </div>

        {/* Filter options */}
        <div className="px-[35px] py-lg">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setSelectedFilter(filter.id)}
              className={`w-full text-left py-md px-md rounded-xl mb-sm transition-colors ${
                selectedFilter === filter.id
                  ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900'
                  : 'bg-neutral-100 dark:bg-neutral-800 text-black dark:text-white'
              }`}
            >
              <span className="font-bold">{filter.label}</span>
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="px-[35px] pb-lg flex gap-md">
          <button
            onClick={onClose}
            className="flex-1 bg-neutral-100 dark:bg-neutral-800 text-black dark:text-white rounded-xl py-md font-bold hover:opacity-90 transition-opacity"
          >
            Отмена
          </button>
          <button
            onClick={handleApply}
            className="flex-1 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-xl py-md font-bold hover:opacity-90 transition-opacity"
          >
            Применить
          </button>
        </div>
      </div>
    </div>
  );
};

