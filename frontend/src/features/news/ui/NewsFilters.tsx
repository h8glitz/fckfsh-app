/**
 * NewsFilters Component
 * Provides filtering controls for news list (category, search)
 */

import React, { useState, useEffect } from 'react';
import { NewsFilters as NewsFiltersType } from '../model/types';
import { Search, X } from 'lucide-react';

export interface NewsFiltersProps {
  filters: NewsFiltersType;
  onFilterChange: (filters: NewsFiltersType) => void;
}

// News categories (could be fetched from backend in future)
const NEWS_CATEGORIES = [
  'All',
  'Events',
  'Trends',
  'Industry',
  'Designers',
  'Collections',
  'Sustainability',
  'Business',
];

export const NewsFilters: React.FC<NewsFiltersProps> = ({ filters, onFilterChange }) => {
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

  // Debounced search
  useEffect(() => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }

    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        onFilterChange({ ...filters, search: searchInput || undefined });
      }
    }, 500); // 500ms debounce

    setDebounceTimer(timer);

    return () => {
      if (timer) {
        clearTimeout(timer);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const handleCategoryChange = (category: string) => {
    const newCategory = category === 'All' ? undefined : category;
    onFilterChange({ ...filters, category: newCategory });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    onFilterChange({ limit: filters.limit, offset: filters.offset });
  };

  const hasActiveFilters = filters.category || filters.search;

  return (
    <div className="bg-bg-surface dark:bg-gray-darkest rounded-lg shadow-md p-4 mb-6">
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Input */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-muted" />
            <input
              type="text"
              placeholder="Search news..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border-default dark:border-border-strong rounded-lg 
                       bg-bg-surface dark:bg-gray-very-dark text-text-primary dark:text-text-inverse
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent
                       placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>
        </div>

        {/* Category Dropdown */}
        <div className="md:w-48">
          <select
            value={filters.category || 'All'}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full px-4 py-2 border border-border-default dark:border-border-strong rounded-lg 
                     bg-bg-surface dark:bg-gray-very-dark text-text-primary dark:text-text-inverse
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent
                     cursor-pointer"
          >
            {NEWS_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={handleClearFilters}
            className="flex items-center gap-2 px-4 py-2 bg-bg-hover dark:bg-gray-very-dark 
                     text-text-secondary dark:text-text-hint rounded-lg
                     hover:bg-bg-active dark:hover:bg-gray-dark transition-colors"
          >
            <X className="w-4 h-4" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.category && (
            <span
              className="inline-flex items-center gap-1 px-3 py-1 bg-status-info dark:bg-blue-900 
                           text-admin-info-text dark:text-blue-200 rounded-full text-sm"
            >
              Category: {filters.category}
            </span>
          )}
          {filters.search && (
            <span
              className="inline-flex items-center gap-1 px-3 py-1 bg-status-success dark:bg-green-900 
                           text-status-success-text dark:text-green-200 rounded-full text-sm"
            >
              Search: {filters.search}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
