/**
 * BrandSelectionPage Component
 *
 * Page to browse and select brands
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { useDataCache } from '@/features/data-cache';
import { BrandCard } from './BrandCard';
import type { Brand } from '../model/types';

export const BrandSelectionPage: React.FC = () => {
  const navigate = useNavigate();
  const { getAllBrands, getUserBrands, getCachedData } = useDataCache();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [error, setError] = useState('');
  const [selectingBrand, setSelectingBrand] = useState<number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [checkingUserBrand, setCheckingUserBrand] = useState(true);
  const { t } = useTranslation();

  // Проверяем есть ли у пользователя бренд
  useEffect(() => {
    const checkUserBrand = async () => {
      try {
        console.log('🔍 [BrandSelectionPage] Проверяем бренды пользователя...');
        
        // Сначала пытаемся получить из кэша (моментально)
        const cachedUserBrands = getCachedData('userBrands');
        if (cachedUserBrands && Array.isArray(cachedUserBrands) && cachedUserBrands.length > 0) {
          console.log('⚡ [BrandSelectionPage] Бренды из кэша:', cachedUserBrands);
          navigate(`/brand/${cachedUserBrands[0].id}`, { replace: true });
          return;
        }
        
        // Если нет в кэше, загружаем (используем предзагруженные данные)
        const userBrands = await getUserBrands();
        console.log('📦 [BrandSelectionPage] Бренды пользователя:', userBrands);
        if (userBrands && userBrands.length > 0) {
          // Если у пользователя есть бренд - редиректим на него
          console.log('➡️ [BrandSelectionPage] Редирект на бренд:', userBrands[0].id);
          navigate(`/brand/${userBrands[0].id}`, { replace: true });
          return;
        }
      } catch (err) {
        console.error('❌ [BrandSelectionPage] Ошибка при проверке бренда пользователя:', err);
      } finally {
        setCheckingUserBrand(false);
      }
    };

    checkUserBrand();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Управление кнопкой "назад" в Telegram
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg?.BackButton) return;

    const handleBack = () => navigate('/');

    // Показываем кнопку "назад" и настраиваем её
    tg.BackButton.show();
    tg.BackButton.onClick(handleBack);

    // При размонтировании компонента удаляем обработчик
    return () => {
      tg.BackButton.offClick(handleBack);
    };
  }, [navigate]);

  useEffect(() => {
    if (checkingUserBrand) return; // Не загружаем бренды пока проверяем пользовательский бренд

    const fetchBrands = async () => {
      try {
        console.log('🔵 [BrandSelectionPage] Начинаем загрузку брендов...');
        
        // Сначала показываем кэшированные данные (моментально)
        const cachedBrands = getCachedData('allBrands');
        if (cachedBrands && Array.isArray(cachedBrands)) {
          console.log('⚡ [BrandSelectionPage] Показываем бренды из кэша:', cachedBrands.length);
          setBrands(cachedBrands);
          setError('');
        } else {
          setIsLoading(true);
        }

        // Затем загружаем актуальные данные (обновляем кэш в фоне)
        console.log('🌐 [BrandSelectionPage] Запрашиваем актуальные бренды...');
        const brandsData = await getAllBrands();
        console.log('✅ [BrandSelectionPage] Получены бренды:', brandsData);
        console.log('📊 [BrandSelectionPage] Количество брендов:', brandsData?.length || 0);
        setBrands(brandsData || []);
        setError('');
      } catch (err) {
        console.error('❌ [BrandSelectionPage] Ошибка при получении брендов:', err);
        // Если ошибка и нет кэша - показываем ошибку
        if (!getCachedData('allBrands')) {
          setError('Не удалось загрузить бренды');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchBrands();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkingUserBrand]);

  const handleRefresh = async () => {
    if (isRefreshing) return;

    try {
      setIsRefreshing(true);
      const brandsData = await getAllBrands(true); // forceRefresh = true
      setBrands(brandsData || []);
      setError('');
    } catch (err) {
      console.error('Ошибка при обновлении брендов:', err);
      setError('Не удалось обновить список брендов');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCreateBrand = () => {
    navigate('/create-brand');
  };

  const handleSelectBrand = async (id: number) => {
    try {
      setSelectingBrand(id);

      // Проверяем, не состоит ли пользователь уже в этом бренде
      // Используем кэш для быстрой проверки
      const userBrands = await getUserBrands();

      const isMember = userBrands.some((brand: Brand) => brand.id === id);

      if (isMember) {
        navigate(`/brand/${id}`);
      } else {
        navigate('/brand-selected', {
          state: { brand: { id } },
        });
      }
    } catch (err) {
      console.error('Ошибка при проверке членства в бренде:', err);
      navigate('/brand-selected', {
        state: { brand: { id } },
      });
    } finally {
      setSelectingBrand(null);
    }
  };

  // Показываем лоадер пока проверяем есть ли у пользователя бренд
  if (checkingUserBrand) {
    return (
      <div className="font-sans bg-neutral-100 min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
      </div>
    );
  }

  return (
    <div className="font-sans bg-ui-page-bg min-h-screen flex flex-col">
      <div className="w-full flex-1 px-md pt-[96px] pb-xl flex flex-col items-center relative overflow-hidden">
        {/* Заголовок и кнопка добавления */}
        <div className="w-full max-w-[600px] flex items-center justify-between mb-md relative px-sm">
          <div className="w-[28px]"></div>
          <h1 className="text-2xl font-gill-bold text-text-primary text-center absolute left-1/2 -translate-x-1/2 whitespace-nowrap">
            {t('title')}
          </h1>
          <div className="flex items-center">
            <img
              src="/icons/brand-add.svg"
              alt="Добавить"
              className="w-[28px] h-[28px] cursor-pointer"
              onClick={handleCreateBrand}
            />
          </div>
        </div>

        {/* Сообщение об ошибке */}
        {error && (
          <div className="w-full max-w-[600px] bg-neutral-100 border-2 border-brand-error text-brand-error-dark p-[12px] rounded-md mb-md text-center">
            {error}
          </div>
        )}

        {/* Индикатор загрузки */}
        {isLoading && !isRefreshing && (!brands || brands.length === 0) && (
          <div className="flex justify-center items-center py-xl">
            <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
          </div>
        )}

        {/* Поясняющий текст */}
        {!isLoading && brands && brands.length === 0 && (
          <div className="text-sm font-gill-bold text-neutral-500 mb-lg text-center w-full max-w-[600px] px-md">
            {t('noBrands')}
          </div>
        )}

        {/* Список брендов */}
        <div className="flex-1 w-full max-w-[600px] flex flex-col items-center overflow-y-auto pb-[100px] pt-sm">
          {brands &&
            brands.length > 0 &&
            brands.map((brand) => (
              <BrandCard
                key={brand.id}
                brand={brand}
                onClick={() => handleSelectBrand(brand.id)}
                disabled={selectingBrand === brand.id}
              />
            ))}
        </div>
      </div>
    </div>
  );
};
