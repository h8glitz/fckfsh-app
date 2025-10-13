/**
 * BrandSelectionPage Component
 * 
 * Page to browse and select brands
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { brandApi } from '../api/brandApi';
import { BrandCard } from './BrandCard';
import type { Brand } from '../model/types';

export const BrandSelectionPage: React.FC = () => {
  const navigate = useNavigate();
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
        const userBrands = await brandApi.getUserBrands();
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

  useEffect(() => {
    if (checkingUserBrand) return; // Не загружаем бренды пока проверяем пользовательский бренд

    const fetchBrands = async () => {
      try {
        console.log('🔵 [BrandSelectionPage] Начинаем загрузку брендов...');
        setIsLoading(true);

        // Загружаем все бренды через новый API
        console.log('🌐 [BrandSelectionPage] Запрашиваем актуальные бренды...');
        const brandsData = await brandApi.getAll();
        console.log('✅ [BrandSelectionPage] Получены бренды:', brandsData);
        console.log('📊 [BrandSelectionPage] Количество брендов:', brandsData?.length || 0);
        setBrands(brandsData || []);
        setError('');
      } catch (err) {
        console.error('❌ [BrandSelectionPage] Ошибка при получении брендов:', err);
        setError('Не удалось загрузить бренды');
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
      const brandsData = await brandApi.getAll();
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
      const userBrands = await brandApi.getUserBrands();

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
      <div className="font-sans bg-[#f0f0f0] min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#555]"></div>
      </div>
    );
  }

  return (
    <div className="font-sans bg-[#f0f0f0] min-h-screen flex flex-col items-center">
      <div className="bg-[#e6e6e6] w-full max-w-md flex-1 px-4 pt-24 pb-8 flex flex-col items-center relative overflow-hidden">
        {/* Заголовок и кнопка добавления */}
        <div className="w-full max-w-[90%] flex items-center justify-between mb-4 relative">
          <div className="w-[30px]"></div>
          <h1 className="text-[24px] font-gill-bold text-[#000000] text-center absolute left-1/2 -translate-x-1/2">
            {t('title')}
          </h1>
          <div className="flex items-center">
            <img
              src="/icons/brand-add.svg"
              alt="Добавить"
              className="w-[30px] h-[30px] cursor-pointer"
              onClick={handleCreateBrand}
            />
          </div>
        </div>

        {/* Сообщение об ошибке */}
        {error && (
          <div className="w-[90%] bg-[#ffebee] text-[#f44336] p-3 rounded-lg mb-4 text-center">
            {error}
          </div>
        )}

        {/* Индикатор загрузки */}
        {isLoading && !isRefreshing && (!brands || brands.length === 0) && (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#555]"></div>
          </div>
        )}

        {/* Поясняющий текст */}
        {!isLoading && brands && brands.length === 0 && (
          <div className="text-[14px] font-gill-bold text-[#8e8e8e] mb-6 text-center w-[90%]">
            {t('noBrands')}
          </div>
        )}

        {/* Список брендов */}
        <div className="flex-1 w-full flex flex-col items-center overflow-y-auto pb-20 pt-2">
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

