import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { brandApi } from '../api/brandApi';
import { BrandListCard } from './BrandListCard';
import type { Brand } from '../model/types';
import { debounce } from 'lodash';

// Типы для фильтров
interface BrandFilters {
  search: string;
  sortBy: 'name' | 'membersCount' | 'createdAt' | 'random';
  sortOrder: 'asc' | 'desc';
  minMembers?: number;
  maxMembers?: number;
  showOnlyMyBrands: boolean;
  showOnlySubscribed: boolean;
}

export const BrandSearchPage: React.FC = () => {
  const navigate = useNavigate();

  // Состояния
  const [brands, setBrands] = useState<Brand[]>([]);
  const [filteredBrands, setFilteredBrands] = useState<Brand[]>([]);
  const [subscribedBrandIds, setSubscribedBrandIds] = useState<Set<number>>(new Set());
  const [myBrandIds, setMyBrandIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Фильтры
  const [filters, setFilters] = useState<BrandFilters>({
    search: '',
    sortBy: 'random',
    sortOrder: 'desc',
    showOnlyMyBrands: false,
    showOnlySubscribed: false,
  });

  // Загрузка брендов при монтировании
  useEffect(() => {
    loadBrands();
  }, []);

  const loadBrands = async () => {
    try {
      setIsLoading(true);

      // Загружаем все бренды
      const allBrandsResponse = await brandApi.getAll();

      // Случайная сортировка для начального отображения
      const shuffled = [...(allBrandsResponse || [])].sort(() => Math.random() - 0.5);
      setBrands(shuffled);
      setFilteredBrands(shuffled.slice(0, 10)); // Показываем первые 10 случайных

      // Загружаем подписки пользователя
      try {
        const subscriptions = await brandApi.getSubscribedBrands();
        if (subscriptions && subscriptions.length > 0) {
          setSubscribedBrandIds(new Set(subscriptions.map(b => b.id)));
        }
      } catch (err) {
        console.log('Не удалось загрузить подписки');
      }

      // Загружаем бренды пользователя
      try {
        const userBrands = await brandApi.getUserBrands();
        if (userBrands && userBrands.length > 0) {
          setMyBrandIds(new Set(userBrands.map(b => b.id)));
          // Участники бренда автоматически подписаны
          setSubscribedBrandIds(prev => new Set([...prev, ...userBrands.map(b => b.id)]));
        }
      } catch (err) {
        console.log('Не удалось загрузить бренды пользователя');
      }

    } catch (error) {
      console.error('Ошибка загрузки брендов:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Дебаунс для поиска
  const debouncedSearch = useCallback(
    debounce((searchTerm: string, currentFilters: BrandFilters) => {
      applyFilters({ ...currentFilters, search: searchTerm });
    }, 300),
    [brands]
  );

  // Обработчик изменения поиска
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value;
    setFilters(prev => ({ ...prev, search: searchTerm }));
    debouncedSearch(searchTerm, filters);
  };

  // Применение фильтров
  const applyFilters = useCallback((currentFilters: BrandFilters) => {
    let result = [...brands];

    // Поиск по названию
    if (currentFilters.search) {
      result = result.filter(brand =>
        brand.name.toLowerCase().includes(currentFilters.search.toLowerCase()) ||
        brand.description?.toLowerCase().includes(currentFilters.search.toLowerCase())
      );
    }

    // Фильтр по подпискам
    if (currentFilters.showOnlySubscribed) {
      result = result.filter(brand => subscribedBrandIds.has(brand.id));
    }

    // Фильтр по моим брендам
    if (currentFilters.showOnlyMyBrands) {
      result = result.filter(brand => myBrandIds.has(brand.id));
    }

    // Фильтр по количеству участников
    if (currentFilters.minMembers !== undefined) {
      result = result.filter(brand => (brand.membersCount || 0) >= currentFilters.minMembers!);
    }
    if (currentFilters.maxMembers !== undefined) {
      result = result.filter(brand => (brand.membersCount || 0) <= currentFilters.maxMembers!);
    }

    // Сортировка
    if (currentFilters.sortBy !== 'random') {
      result.sort((a, b) => {
        let compareValue = 0;

        switch (currentFilters.sortBy) {
          case 'name':
            compareValue = a.name.localeCompare(b.name);
            break;
          case 'membersCount':
            compareValue = (a.membersCount || 0) - (b.membersCount || 0);
            break;
          case 'createdAt':
            compareValue = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            break;
        }

        return currentFilters.sortOrder === 'asc' ? compareValue : -compareValue;
      });
    } else {
      // Случайная сортировка
      result = result.sort(() => Math.random() - 0.5);
    }

    setFilteredBrands(result);
  }, [brands, subscribedBrandIds, myBrandIds]);

  // Обработчик изменения фильтров
  const handleFilterChange = (key: keyof BrandFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    applyFilters(newFilters);
  };

  // Обработчики подписки/отписки
  const handleSubscribe = async (brandId: number) => {
    try {
      await brandApi.subscribeToBrand(brandId);
      setSubscribedBrandIds(prev => new Set([...prev, brandId]));
    } catch (error) {
      console.error('Ошибка подписки:', error);
      // Обновляем локально даже если API не работает
      setSubscribedBrandIds(prev => new Set([...prev, brandId]));
    }
  };

  const handleUnsubscribe = async (brandId: number) => {
    try {
      await brandApi.unsubscribeFromBrand(brandId);
      setSubscribedBrandIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(brandId);
        return newSet;
      });
    } catch (error) {
      console.error('Ошибка отписки:', error);
      setSubscribedBrandIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(brandId);
        return newSet;
      });
    }
  };

  // Сброс фильтров
  const resetFilters = () => {
    const defaultFilters: BrandFilters = {
      search: '',
      sortBy: 'random',
      sortOrder: 'desc',
      showOnlyMyBrands: false,
      showOnlySubscribed: false,
    };
    setFilters(defaultFilters);
    applyFilters(defaultFilters);
  };

  return (
    <div className="min-h-screen bg-ui-page-bg pt-[52px] pb-[100px]">
      {/* Header */}
      <div className="sticky top-0 bg-ui-page-bg z-10 pb-md">
        <div className="w-full flex items-center justify-between px-[35px] py-md">
          <button
            onClick={() => navigate('/brands')}
            className="w-[32px] h-[32px] flex items-center justify-center rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-black dark:text-white">
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <h1 className="text-xl font-gill-bold text-black dark:text-white">
            Поиск брендов
          </h1>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-[32px] h-[32px] flex items-center justify-center rounded-full hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-black dark:text-white">
              <path d="M3 4h18M3 12h12M3 20h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-[35px]">
          <div className="relative">
            <input
              type="text"
              value={filters.search}
              onChange={handleSearchChange}
              placeholder="Поиск брендов..."
              className="w-full bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-full px-lg py-sm pl-[40px] text-black dark:text-white focus:outline-none focus:border-blue-500"
            />
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="absolute left-[12px] top-1/2 transform -translate-y-1/2 text-neutral-500"
            >
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
              <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>

            {filters.search && (
              <button
                onClick={() => handleFilterChange('search', '')}
                className="absolute right-[12px] top-1/2 transform -translate-y-1/2 text-neutral-500 hover:text-neutral-700"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="px-[35px] mt-md space-y-md bg-white dark:bg-neutral-900 mx-[35px] p-md rounded-2xl">
            {/* Sort Options */}
            <div>
              <label className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 mb-xs block">
                Сортировка
              </label>
              <div className="grid grid-cols-2 gap-sm">
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="bg-neutral-100 dark:bg-neutral-800 rounded-xl px-sm py-xs text-sm"
                >
                  <option value="random">Случайно</option>
                  <option value="name">По названию</option>
                  <option value="membersCount">По участникам</option>
                  <option value="createdAt">По дате создания</option>
                </select>

                {filters.sortBy !== 'random' && (
                  <select
                    value={filters.sortOrder}
                    onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                    className="bg-neutral-100 dark:bg-neutral-800 rounded-xl px-sm py-xs text-sm"
                  >
                    <option value="asc">По возрастанию</option>
                    <option value="desc">По убыванию</option>
                  </select>
                )}
              </div>
            </div>

            {/* Filter Options */}
            <div className="space-y-sm">
              <label className="flex items-center gap-sm">
                <input
                  type="checkbox"
                  checked={filters.showOnlyMyBrands}
                  onChange={(e) => handleFilterChange('showOnlyMyBrands', e.target.checked)}
                  className="w-5 h-5 rounded"
                />
                <span className="text-sm">Только мои бренды</span>
              </label>

              <label className="flex items-center gap-sm">
                <input
                  type="checkbox"
                  checked={filters.showOnlySubscribed}
                  onChange={(e) => handleFilterChange('showOnlySubscribed', e.target.checked)}
                  className="w-5 h-5 rounded"
                />
                <span className="text-sm">Только подписки</span>
              </label>
            </div>

            {/* Members Range */}
            <div>
              <label className="text-sm font-semibold text-neutral-600 dark:text-neutral-400 mb-xs block">
                Количество участников
              </label>
              <div className="grid grid-cols-2 gap-sm">
                <input
                  type="number"
                  placeholder="От"
                  value={filters.minMembers || ''}
                  onChange={(e) => handleFilterChange('minMembers', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="bg-neutral-100 dark:bg-neutral-800 rounded-xl px-sm py-xs text-sm"
                />
                <input
                  type="number"
                  placeholder="До"
                  value={filters.maxMembers || ''}
                  onChange={(e) => handleFilterChange('maxMembers', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="bg-neutral-100 dark:bg-neutral-800 rounded-xl px-sm py-xs text-sm"
                />
              </div>
            </div>

            {/* Reset Button */}
            <button
              onClick={resetFilters}
              className="w-full bg-neutral-200 dark:bg-neutral-800 text-black dark:text-white rounded-xl px-lg py-sm text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="px-[35px] mb-md">
        <p className="text-sm text-neutral-500">
          {filteredBrands.length === 0
            ? 'Ничего не найдено'
            : `Найдено брендов: ${filteredBrands.length}`
          }
        </p>
      </div>

      {/* Brands List */}
      <div className="px-[35px]">
        {isLoading ? (
          <div className="flex justify-center items-center py-xl">
            <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
          </div>
        ) : (
          <div className="space-y-md">
            {filteredBrands.map((brand) => (
              <BrandListCard
                key={brand.id}
                brand={brand}
                isSubscribed={subscribedBrandIds.has(brand.id)}
                isMyBrand={myBrandIds.has(brand.id)}
                onSubscribe={handleSubscribe}
                onUnsubscribe={handleUnsubscribe}
                onClick={() => navigate(`/brand/${brand.id}`)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Empty State */}
      {!isLoading && filteredBrands.length === 0 && (
        <div className="flex flex-col items-center justify-center py-xl">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" className="text-neutral-400 mb-md">
            <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
            <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            <path d="M8 11h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <p className="text-neutral-500 text-center">
            {filters.search
              ? `По запросу "${filters.search}" ничего не найдено`
              : 'Нет брендов, соответствующих фильтрам'
            }
          </p>
          {(filters.search || filters.showOnlyMyBrands || filters.showOnlySubscribed) && (
            <button
              onClick={resetFilters}
              className="mt-md bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-full px-lg py-sm text-sm font-bold hover:opacity-90 transition-opacity"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      )}
    </div>
  );
};