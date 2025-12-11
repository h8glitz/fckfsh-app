/**
 * BrandSelectedPage Component
 *
 * Page shown when user selects a brand (to join or view)
 */

import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { brandApi } from '../api/brandApi';
import type { Brand } from '../model/types';

interface BrandMember {
  id: number;
  userId: number;
  role: string;
  User?: {
    id: number;
    username: string;
    avatar?: string;
    level?: number;
  };
}

interface BrandWithStats extends Brand {
  stats?: {
    level?: number;
    experience?: number;
    reputation?: number;
    profitability?: number;
    innovation?: number;
  };
  BrandMembers?: BrandMember[];
}

export const BrandSelectedPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { brandId: urlBrandId } = useParams();
  const [brand, setBrand] = useState<BrandWithStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestSending, setRequestSending] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [error, setError] = useState('');

  const brandId = urlBrandId || location.state?.brand?.id;

  useEffect(() => {
    if (!brandId) {
      navigate('/brands');
      return;
    }

    const loadBrand = async () => {
      try {
        setLoading(true);

        // Проверяем, не является ли пользователь уже членом бренда
        const userBrands = await brandApi.getUserBrands();
        const isMember = userBrands.some((b: Brand) => b.id.toString() === brandId.toString());

        if (isMember) {
          navigate(`/brand/${brandId}`);
          return;
        }

        // Проверяем, есть ли активная заявка (с обработкой ошибок)
        let hasRequest = false;
        try {
          const requestStatus = await brandApi.checkBrandRequestStatus(brandId);
          hasRequest = requestStatus.hasActiveRequest;
        } catch (err) {
          console.warn('Не удалось проверить статус заявки:', err);
        }
        setRequestSent(hasRequest);

        // Получаем данные о бренде
        const brandData = await brandApi.getById(brandId);

        // Получаем статистику бренда (с обработкой ошибок)
        let brandStats = null;
        try {
          brandStats = await brandApi.getBrandStats(brandId);
        } catch (err) {
          console.warn('Не удалось загрузить статистику бренда:', err);
        }

        // Получаем уровни участников (с обработкой ошибок)
        let memberLevels: any[] = [];
        try {
          memberLevels = await brandApi.getBrandMemberLevels(brandId);
        } catch (err) {
          console.warn('Не удалось загрузить уровни участников:', err);
        }

        // Объединяем уровни с данными участников
        const members = brandData.members || brandData.BrandMembers || [];
        const membersWithLevels = members.map((member: BrandMember) => {
          const lvlInfo = memberLevels.find((l: any) => l.userId === member.userId);
          const level = lvlInfo?.level ?? member.User?.level ?? member.user?.level ?? 1;
          return {
            ...member,
            User: member.User || member.user,
            user: member.User || member.user,
          };
        });

        setBrand({
          ...brandData,
          stats: brandStats,
          members: membersWithLevels,
          BrandMembers: membersWithLevels, // для обратной совместимости
        });
      } catch (err) {
        console.error('Error loading brand:', err);
        setError('Не удалось загрузить данные бренда');
      } finally {
        setLoading(false);
      }
    };

    loadBrand();
  }, [brandId, navigate]);

  const handleSubmitRequest = async () => {
    if (!brandId) {
      setError('Не указан ID бренда');
      return;
    }

    try {
      setRequestSending(true);
      await brandApi.requestJoinBrand(brandId);
      setRequestSent(true);
      setSubmitSuccess(true);

      setTimeout(() => {
        setSubmitSuccess(false);
      }, 3000);
    } catch (err: any) {
      console.error('Ошибка при отправке заявки:', err);

      // Если заявка уже была отправлена ранее
      if (err.message?.includes('уже отправлена') || err.message?.includes('already sent')) {
        setRequestSent(true);
        setSubmitSuccess(true);

        setTimeout(() => {
          setSubmitSuccess(false);
        }, 3000);
      } else {
        setError('Не удалось отправить заявку на вступление в бренд');
      }
    } finally {
      setRequestSending(false);
    }
  };

  if (loading) {
    return (
      <div className="screen-brand flex flex-col h-screen bg-ui-page-bg p-md rounded-lg overflow-auto relative pb-[80px]">
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
        </div>
      </div>
    );
  }

  if (error || !brand) {
    return (
      <div className="screen-brand flex flex-col h-screen bg-ui-page-bg p-md rounded-lg overflow-auto relative pb-[80px]">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="text-brand-error font-semibold mb-sm">
              {error || 'Не удалось загрузить данные бренда'}
            </p>
            <button
              onClick={() => navigate('/brands')}
              className="bg-bg-surface text-neutral-600 px-md py-sm rounded-full"
            >
              К списку брендов
            </button>
          </div>
        </div>
      </div>
    );
  }

  const level = brand.stats?.level || 1;
  const logoUrl = brand.logo?.startsWith('uploads/logos/')
    ? `${import.meta.env.VITE_API_URL}${brand.logo}`
    : brand.logo;

  return (
    <div className="screen-brand flex flex-col h-screen bg-ui-page-bg p-md rounded-lg overflow-auto relative pb-[80px]">
      {/* Уведомление об успехе */}
      {submitSuccess && (
        <div className="fixed top-10 left-1/2 transform -translate-x-1/2 bg-brand-success text-text-inverse px-lg py-[12px] rounded-full shadow-large z-50 flex items-center animate-fade-in">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-[20px] w-[20px] mr-sm"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          Заявка успешно отправлена!
        </div>
      )}

      {/* Профиль бренда */}
      <div className="flex flex-col items-center mt-[120px] mb-md relative">
        <div className="w-[80px] h-[80px] rounded-full border-2 border-neutral-900 bg-bg-surface flex items-center justify-center text-2xl font-semibold text-neutral-500 overflow-hidden">
          {logoUrl ? (
            <img src={logoUrl} alt="Brand avatar" className="w-full h-full object-cover" />
          ) : (
            <span>{brand.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
      </div>

      {/* Название бренда */}
      <div className="flex justify-center items-center mb-xs text-3xl font-gill-bold">
        {brand.name}
      </div>

      {/* Описание */}
      <div className="flex justify-center items-center text-xl mb-md">
        {brand.description || 'Нет описания'}
      </div>

      {/* Прогресс и кнопка подачи заявки */}
      <div className="flex items-center justify-center mb-lg w-full">
        <div className="flex items-center">
          <div className="w-[44px] h-[44px] rounded-full bg-bg-surface flex items-center justify-center text-xl font-bold text-neutral-900 border-0 z-10">
            {level}
          </div>
          <div className="h-6 bg-neutral-300 rounded-full relative w-[80px] -ml-md shadow-none">
            <div
              className="h-full bg-bg-surface rounded-full"
              style={{ width: `${((brand.stats?.experience || 0) / 100) * 100}%` }}
            ></div>
          </div>
        </div>

        {requestSent ? (
          <div className="ml-md bg-brand-success text-text-inverse rounded-full py-sm px-md flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-[20px] w-[20px] mr-sm"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            Заявка отправлена
          </div>
        ) : (
          <button
            onClick={handleSubmitRequest}
            disabled={requestSending || requestSent}
            className="ml-md bg-neutral-700 font-gill-semibold text-text-inverse rounded-full py-sm px-md flex items-center hover:bg-neutral-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <img src="/icons/CONVERT.svg" alt="Convert" className="h-[16px] w-[20px] mr-sm" />
            {requestSending ? 'Отправка...' : 'Подать заявку'}
          </button>
        )}
      </div>

      {/* Роли */}
      <div className="flex justify-center items-center">
        <div className="flex w-[340px]">
          <div className="flex flex-col gap-[12px] w-full">
            {(brand.members || brand.BrandMembers) &&
            (brand.members || brand.BrandMembers).length > 0 ? (
              (brand.members || brand.BrandMembers).map((member, idx) => (
                <div
                  key={idx}
                  className="flex justify-between items-center bg-bg-surface p-[6px] rounded-full"
                >
                  <div className="flex items-center">
                    <div className="relative w-[48px] h-[48px] bg-neutral-400 rounded-full flex items-center justify-center text-text-inverse font-bold text-lg mr-[12px] overflow-visible">
                      <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
                        {member.User?.avatar || member.user?.avatar ? (
                          <img
                            src={
                              (member.User?.avatar || member.user?.avatar).startsWith('/avatars/')
                                ? `${import.meta.env.VITE_API_URL}${member.User?.avatar || member.user?.avatar}`
                                : member.User?.avatar || member.user?.avatar
                            }
                            alt={member.User?.username || member.user?.username}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-lg">
                            {(member.User?.username || member.user?.username || 'U')
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="absolute -bottom-0.5 -right-0.5 w-[16px] h-[16px] bg-neutral-600 rounded-full flex items-center justify-center text-xs font-gill-bold text-text-inverse">
                        {member?.User?.level ?? member?.user?.level ?? '1'}
                      </div>
                    </div>
                    <div className="ml-xs">
                      <h3 className="font-gill-bold text-2xl -mt-0.5 ml-1.4">
                        {member.User?.username || member.user?.username || 'Пользователь'}
                      </h3>
                      <p className="font-gill-bold text-base -mt-2 ml-1.4 text-neutral-500">
                        {member.role}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-neutral-500">Нет участников</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
