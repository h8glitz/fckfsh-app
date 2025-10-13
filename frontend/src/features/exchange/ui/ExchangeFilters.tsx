// Exchange filters component (T031)
import React, { useState } from 'react';
import { ExchangeFilters as ExchangeFiltersType } from '../model/types';

interface ExchangeFiltersProps {
  filters: ExchangeFiltersType;
  onFilterChange: (filters: ExchangeFiltersType) => void;
  onClear?: () => void;
}

const RARITIES = ['common', 'rare', 'epic', 'legendary', 'mythic'];
const CATEGORIES = ['clothing', 'accessory', 'consumable', 'avatar'];

export const ExchangeFilters: React.FC<ExchangeFiltersProps> = ({
  filters,
  onFilterChange,
  onClear,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleRarityChange = (rarity: string) => {
    onFilterChange({
      ...filters,
      rarity: filters.rarity === rarity ? undefined : rarity,
    });
  };

  const handleCategoryChange = (category: string) => {
    onFilterChange({
      ...filters,
      category: filters.category === category ? undefined : category,
    });
  };

  const handlePriceChange = (type: 'min' | 'max', value: number) => {
    if (type === 'min') {
      onFilterChange({ ...filters, priceMin: value || undefined });
    } else {
      onFilterChange({ ...filters, priceMax: value || undefined });
    }
  };

  const handleSearchChange = (search: string) => {
    onFilterChange({ ...filters, search: search || undefined });
  };

  const handleClear = () => {
    onFilterChange({});
    onClear?.();
  };

  const hasActiveFilters = !!(
    filters.rarity ||
    filters.category ||
    filters.priceMin ||
    filters.priceMax ||
    filters.search
  );

  return (
    <div className="bg-white rounded-2xl p-4 mx-auto my-4 w-[90%] max-w-[400px] shadow-sm">
      {/* Filter header */}
      <div className="flex justify-between items-center mb-3">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 text-[#424242] font-bold"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Фильтры
          {hasActiveFilters && (
            <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5">
              Активны
            </span>
          )}
        </button>
        {hasActiveFilters && (
          <button
            onClick={handleClear}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Очистить
          </button>
        )}
      </div>

      {/* Expanded filters */}
      {isExpanded && (
        <div className="space-y-4 pt-2 border-t">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Поиск по названию
            </label>
            <input
              type="text"
              value={filters.search || ''}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Введите название предмета..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Rarity filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Редкость
            </label>
            <div className="flex flex-wrap gap-2">
              {RARITIES.map((rarity) => (
                <button
                  key={rarity}
                  onClick={() => handleRarityChange(rarity)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    filters.rarity === rarity
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {rarity}
                </button>
              ))}
            </div>
          </div>

          {/* Category filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Категория
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryChange(category)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    filters.category === category
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Price range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Диапазон цен (монеты)
            </label>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={filters.priceMin || ''}
                onChange={(e) => handlePriceChange('min', Number(e.target.value))}
                placeholder="От"
                className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-gray-500">—</span>
              <input
                type="number"
                value={filters.priceMax || ''}
                onChange={(e) => handlePriceChange('max', Number(e.target.value))}
                placeholder="До"
                className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

