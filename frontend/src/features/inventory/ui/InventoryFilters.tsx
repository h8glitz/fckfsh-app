import React from 'react';
import { ItemType, ItemCategory, ItemRarity } from '@/entities/item';
import { itemModel } from '@/entities/item/model/item';
import { InventoryFilters as FiltersType, InventorySortOption } from '../model/types';

interface InventoryFiltersProps {
  filters: FiltersType;
  sortBy: InventorySortOption;
  onFiltersChange: (filters: FiltersType) => void;
  onSortChange: (sortBy: InventorySortOption) => void;
  itemCounts?: {
    byType?: Record<ItemType, number>;
    byRarity?: Record<ItemRarity, number>;
    equipped?: number;
    total?: number;
  };
  className?: string;
}

export const InventoryFilters: React.FC<InventoryFiltersProps> = ({
  filters,
  sortBy,
  onFiltersChange,
  onSortChange,
  itemCounts,
  className = ''
}) => {
  const handleFilterChange = (key: keyof FiltersType, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value === 'all' ? undefined : value
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFiltersChange({
      ...filters,
      search: e.target.value
    });
  };

  const clearFilters = () => {
    onFiltersChange({});
    onSortChange(InventorySortOption.NEWEST);
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== undefined);

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 space-y-4 ${className}`}>
      {/* Поиск */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Поиск
        </label>
        <div className="relative">
          <input
            type="text"
            value={filters.search || ''}
            onChange={handleSearchChange}
            placeholder="Поиск по названию..."
            className="w-full px-3 py-2 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <svg 
            className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" 
            />
          </svg>
        </div>
      </div>

      {/* Тип предмета */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Тип предмета
        </label>
        <select
          value={filters.type || 'all'}
          onChange={(e) => handleFilterChange('type', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">Все типы {itemCounts?.total && `(${itemCounts.total})`}</option>
          {Object.values(ItemType).map(type => (
            <option key={type} value={type}>
              {itemModel.getTypeName(type)}
              {itemCounts?.byType?.[type] && ` (${itemCounts.byType[type]})`}
            </option>
          ))}
        </select>
      </div>

      {/* Редкость */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Редкость
        </label>
        <select
          value={filters.rarity || 'all'}
          onChange={(e) => handleFilterChange('rarity', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">Любая редкость</option>
          {Object.values(ItemRarity).map(rarity => (
            <option key={rarity} value={rarity}>
              {itemModel.getRarityName(rarity)}
              {itemCounts?.byRarity?.[rarity] && ` (${itemCounts.byRarity[rarity]})`}
            </option>
          ))}
        </select>
      </div>

      {/* Статус экипировки */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Статус
        </label>
        <select
          value={filters.equipped === undefined ? 'all' : filters.equipped.toString()}
          onChange={(e) => handleFilterChange('equipped', e.target.value === 'true' ? true : e.target.value === 'false' ? false : 'all')}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">Все предметы</option>
          <option value="true">
            Экипированные {itemCounts?.equipped && `(${itemCounts.equipped})`}
          </option>
          <option value="false">
            В инвентаре {itemCounts?.total && itemCounts?.equipped && `(${itemCounts.total - itemCounts.equipped})`}
          </option>
        </select>
      </div>

      {/* Сортировка */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Сортировка
        </label>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as InventorySortOption)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value={InventorySortOption.NEWEST}>Сначала новые</option>
          <option value={InventorySortOption.OLDEST}>Сначала старые</option>
          <option value={InventorySortOption.NAME_ASC}>По названию (А-Я)</option>
          <option value={InventorySortOption.NAME_DESC}>По названию (Я-А)</option>
          <option value={InventorySortOption.RARITY_DESC}>По редкости (высокая)</option>
          <option value={InventorySortOption.RARITY_ASC}>По редкости (низкая)</option>
        </select>
      </div>

      {/* Кнопка сброса */}
      {hasActiveFilters && (
        <button
          onClick={clearFilters}
          className="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M6 18L18 6M6 6l12 12" 
            />
          </svg>
          Сбросить фильтры
        </button>
      )}
    </div>
  );
};