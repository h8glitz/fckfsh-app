/**
 * BrandPage Component
 *
 * Main brand page showing brand details, stats, and members
 * Restored from original with full functionality
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { brandApi } from '../api/brandApi';
import { authApi } from '@/shared/api';
import { BrandFooter } from './BrandFooter';
import type { Brand } from '../model/types';

// Порядок ролей от низшей к высшей
const ROLE_ORDER = ['member', 'дизайнер', 'менеджер', 'креативный директор', 'руководитель'];

interface BrandMember {
  id: number;
  userId: number;
  brandId: number;
  role: string;
  joinedAt: string;
  user?: {
    id: number;
    username: string;
    avatar?: string;
  };
  User?: {
    id: number;
    username: string;
    avatar?: string;
  };
}

interface BrandWithMembers extends Brand {
  BrandMembers?: BrandMember[];
  stats?: {
    reputation?: number;
    profitability?: number;
    innovation?: number;
    level?: number;
    experience?: number;
  };
}

export const BrandPage: React.FC = () => {
  const navigate = useNavigate();
  const { brandId: urlBrandId } = useParams<{ brandId: string }>();
  const { t } = useTranslation();

  const [showEditButtons, setShowEditButtons] = useState(false);
  const [brandData, setBrandData] = useState<BrandWithMembers | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMemberId, setSelectedMemberId] = useState<number | null>(null);
  const [isCurrentUserLeader, setIsCurrentUserLeader] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);

  const brandId = urlBrandId;

  useEffect(() => {
    const fetchBrandData = async () => {
      if (!brandId) {
        setError('Не указан ID бренда');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const [brandDetails, brandStats, profile] = await Promise.all([
          brandApi.getById(parseInt(brandId)),
          brandApi.getStats?.(parseInt(brandId)).catch(() => ({})),
          authApi.getProfile(),
        ]);

        setCurrentUserId(profile.id);

        // Получаем участников
        const members = await brandApi.getMembers(parseInt(brandId));

        setBrandData({
          ...brandDetails,
          BrandMembers: members,
          stats: brandStats,
        });

        // Проверяем, является ли текущий пользователь руководителем бренда
        const currentUserMember = members?.find((member: any) => {
          const user = member.user || member.User;
          return user && user.id === profile.id;
        });

        const isLeader =
          currentUserMember &&
          (currentUserMember.role === 'руководитель' ||
            currentUserMember.role === 'Руководитель' ||
            currentUserMember.role === 'admin');

        setIsCurrentUserLeader(isLeader);
      } catch (err) {
        console.error('Ошибка при загрузке данных бренда:', err);
        setError('Не удалось загрузить данные бренда');
      } finally {
        setLoading(false);
      }
    };

    fetchBrandData();
  }, [brandId]);

  const roleToDisplay = (role: string) => {
    switch (role.toLowerCase()) {
      case 'member':
        return t('member') || 'Участник';
      case 'дизайнер':
        return t('designer') || 'Дизайнер';
      case 'менеджер':
        return t('manager') || 'Менеджер';
      case 'креативный директор':
        return t('creativeDirector') || 'Креативный директор';
      case 'руководитель':
        return t('leader') || 'Руководитель';
      case 'admin':
        return 'Админ';
      default:
        return role;
    }
  };

  const handleMemberClick = (memberId: number) => {
    if (selectedMemberId === memberId) {
      setSelectedMemberId(null);
    } else {
      setSelectedMemberId(memberId);
    }
  };

  const handleDisbandBrand = async () => {
    if (confirm(t('disbandBrandConfirm') || 'Вы уверены, что хотите распустить бренд?')) {
      try {
        setLoading(true);
        await brandApi.delete(parseInt(brandId!));
        navigate('/brand-selection');
      } catch (error) {
        console.error('Ошибка при роспуске бренда:', error);
        navigate('/brand-selection');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleRemoveMember = async (memberId: number) => {
    try {
      if (!confirm('Вы уверены, что хотите удалить этого участника из бренда?')) return;

      await brandApi.removeMember(memberId);

      // Обновляем список участников
      const members = await brandApi.getMembers(parseInt(brandId!));
      setBrandData((prevData) =>
        prevData
          ? {
              ...prevData,
              BrandMembers: members,
            }
          : null
      );

      setSelectedMemberId(null);
    } catch (error) {
      console.error('Ошибка при удалении участника:', error);
      alert('Не удалось удалить участника');
    }
  };

  const handlePromoteMember = async (memberId: number) => {
    try {
      const member = brandData?.BrandMembers?.find((m) => m.id === memberId);
      if (!member) return;

      let currentRoleIndex = ROLE_ORDER.indexOf(member.role.toLowerCase());

      if (currentRoleIndex === -1) {
        currentRoleIndex = 0;
      }

      if (currentRoleIndex >= ROLE_ORDER.length - 1) {
        alert('Этот участник уже имеет максимальную роль');
        return;
      }

      const newRole = ROLE_ORDER[currentRoleIndex + 1];
      const displayRole = roleToDisplay(newRole);

      if (!confirm(`Вы уверены, что хотите повысить этого участника до роли "${displayRole}"?`))
        return;

      await brandApi.updateMemberRole(member.id, newRole);

      const members = await brandApi.getMembers(parseInt(brandId!));
      setBrandData((prevData) =>
        prevData
          ? {
              ...prevData,
              BrandMembers: members,
            }
          : null
      );

      setSelectedMemberId(null);
      const user = member.user || member.User;
      alert(`Участник ${user?.username} успешно повышен до роли "${displayRole}"!`);
    } catch (error) {
      console.error('Ошибка при повышении участника:', error);
      alert('Не удалось повысить участника: ' + ((error as any).message || 'Неизвестная ошибка'));
    }
  };

  const handleDemoteMember = async (memberId: number) => {
    try {
      const member = brandData?.BrandMembers?.find((m) => m.id === memberId);
      if (!member) return;

      let currentRoleIndex = ROLE_ORDER.indexOf(member.role.toLowerCase());

      if (currentRoleIndex === -1) {
        currentRoleIndex = 0;
      }

      if (currentRoleIndex <= 0) {
        alert('Невозможно понизить этого участника - достигнута базовая роль');
        return;
      }

      const newRole = ROLE_ORDER[currentRoleIndex - 1];
      const displayRole = roleToDisplay(newRole);

      if (!confirm(`Вы уверены, что хотите понизить этого участника до роли "${displayRole}"?`))
        return;

      await brandApi.updateMemberRole(member.id, newRole);

      const members = await brandApi.getMembers(parseInt(brandId!));
      setBrandData((prevData) =>
        prevData
          ? {
              ...prevData,
              BrandMembers: members,
            }
          : null
      );

      setSelectedMemberId(null);
      const user = member.user || member.User;
      alert(`Участник ${user?.username} понижен до роли "${displayRole}"`);
    } catch (error) {
      console.error('Ошибка при понижении участника:', error);
      alert('Не удалось понизить участника: ' + ((error as any).message || 'Неизвестная ошибка'));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#e2e2e2]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#555]"></div>
      </div>
    );
  }

  if (error || !brandData) {
    return (
      <div className="screen-brand flex flex-col h-screen bg-[#e2e2e2] p-4 rounded-lg overflow-auto relative pb-20">
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <p className="text-red-600 font-bold mb-2">
              {error || 'Не удалось загрузить данные бренда'}
            </p>
            <button
              onClick={() => navigate('/brand-selection')}
              className="bg-white text-[#4a4a4a] px-4 py-2 rounded-full"
            >
              К списку брендов
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Получаем значения статистики или используем значения по умолчанию
  const reputation = brandData.stats?.reputation || brandData.reputation || 0;
  const profitability = brandData.stats?.profitability || brandData.profitability || 0;
  const innovation = brandData.stats?.innovation || brandData.innovation || 0;
  const level = brandData.stats?.level || brandData.level || 1;
  const experience = brandData.stats?.experience || brandData.experience || 0;

  // Рассчитываем проценты для отображения в графиках (максимум 100%)
  const reputationPercent = Math.min(reputation, 100);
  const profitabilityPercent = Math.min(profitability, 100);
  const innovationPercent = Math.min(innovation, 100);

  return (
    <div className="screen-brand flex flex-col h-screen bg-[#e2e2e2] p-4 rounded-lg overflow-auto relative pb-24">
      {/* Profile Section */}
      <div className="flex flex-col items-center mt-12 mb-4 relative">
        <div className="w-20 h-20 rounded-full border-2 border-black bg-white flex items-center justify-center text-2xl font-semibold text-gray-500 overflow-hidden">
          {brandData.logo ? (
            <img
              src={
                // S3 URL (starts with https://)
                brandData.logo.startsWith('https://') || brandData.logo.startsWith('http://')
                  ? brandData.logo
                  : // Local file (legacy support)
                    brandData.logo.startsWith('/uploads/') || brandData.logo.startsWith('uploads/')
                    ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}/${brandData.logo.replace(/^\/+/, '')}`
                    : // Other (direct path)
                      brandData.logo
              }
              alt="Логотип бренда"
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{brandData.name.charAt(0).toUpperCase()}</span>
          )}
        </div>
        {showEditButtons && (
          <span className="absolute bottom-[-13px] left-16 right-0 mx-auto bg-gray-300 px-2 py-1 rounded-full text-xs font-gill-bold text-[#4a4a4a] w-fit">
            {t('edit') || 'Редактировать'}
          </span>
        )}
      </div>

      {/* Brand Name */}
      <div
        className={`flex justify-center items-center mb-1 text-3xl font-gill-bold text-[#000000] ${showEditButtons ? 'ml-16' : ''}`}
      >
        {brandData.name}
        {showEditButtons && (
          <span className="ml-2 bg-gray-300 px-2 py-1 rounded-full text-sm font-gill-bold text-[#4a4a4a]">
            {t('edit') || 'Редактировать'}
          </span>
        )}
      </div>

      {/* Description */}
      <div
        className={`flex justify-center items-center text-3xl font-gill-light text-[#000000] mb-4 ${showEditButtons ? 'ml-16' : ''}`}
      >
        {brandData.description || 'Нет описания'}
        {showEditButtons && (
          <span className="ml-2 bg-gray-300 px-2 py-1 rounded-full text-sm font-gill-bold text-[#4a4a4a]">
            {t('edit') || 'Редактировать'}
          </span>
        )}
      </div>

      {/* Progress - Level and Experience Bar */}
      <div className="flex items-center justify-center mb-6">
        <div className="w-[45px] h-[45px] rounded-full bg-white flex items-center justify-center text-[26px] font-gill-bold text-[#000000] border-0 z-10">
          {level}
        </div>
        <div className="flex-grow h-6 bg-[#cbcbcb] rounded-full relative max-w-[180px] -ml-4 shadow-none">
          <div
            className="h-full bg-white rounded-full"
            style={{
              width: `${Math.min((experience / 100) * 100, 100)}%`,
            }}
          ></div>
        </div>
      </div>

      {/* Stats Block - Three vertical bars */}
      <div className="flex justify-center items-center mb-8">
        <div className="flex flex-col gap-1 text-sm font-gill-bold text-[#5f5f5f] mr-6">
          <span className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#81954C] mr-2"></div>
            {t('reputation') || 'Репутация'} - <span className="ml-1">{reputationPercent}%</span>
          </span>
          <span className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#AA95CC] mr-2"></div>
            {t('profitability') || 'Прибыльность'} -{' '}
            <span className="ml-1">{profitabilityPercent}%</span>
          </span>
          <span className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-[#D2B66E] mr-2"></div>
            {t('innovation') || 'Инновации'} - <span className="ml-1">{innovationPercent}%</span>
          </span>
        </div>

        <div className="flex gap-4">
          <div className="w-5 h-20 bg-gray-300 rounded-lg relative">
            <div
              className="absolute bottom-0 w-full bg-[#81954C] rounded-lg"
              style={{ height: `${reputationPercent}%` }}
            ></div>
          </div>
          <div className="w-5 h-20 bg-gray-300 rounded-lg relative">
            <div
              className="absolute bottom-0 w-full bg-[#AA95CC] rounded-lg"
              style={{ height: `${profitabilityPercent}%` }}
            ></div>
          </div>
          <div className="w-5 h-20 bg-gray-300 rounded-lg relative">
            <div
              className="absolute bottom-0 w-full bg-[#D2B66E] rounded-lg"
              style={{ height: `${innovationPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Roles - Members List */}
      <div className="flex justify-center items-center">
        <div className="flex w-[330px]">
          <div className="space-y-3 w-full">
            {brandData.BrandMembers && brandData.BrandMembers.length > 0 ? (
              brandData.BrandMembers.map((member) => {
                const user = member.user || member.User;
                return (
                  <div
                    key={member.id}
                    className="flex justify-between items-center bg-white p-3 rounded-full relative"
                  >
                    <div className="flex items-center w-full">
                      <div className="w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-lg mr-3 overflow-hidden">
                        {user?.avatar ? (
                          <img
                            src={
                              // S3 URL (starts with https://)
                              user.avatar.startsWith('https://') ||
                              user.avatar.startsWith('http://')
                                ? user.avatar
                                : // Local file (legacy support)
                                  user.avatar.startsWith('/avatars/') ||
                                    user.avatar.startsWith('/uploads/') ||
                                    user.avatar.startsWith('avatars/') ||
                                    user.avatar.startsWith('uploads/')
                                  ? `${import.meta.env.VITE_API_URL?.replace('/api', '') || ''}/${user.avatar.replace(/^\/+/, '')}`
                                  : // Other (direct path)
                                    user.avatar
                            }
                            alt={user.username}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          user?.username?.charAt(0).toUpperCase() || '👤'
                        )}
                      </div>
                      <div>
                        <h3 className="font-gill-bold text-[20px] text-[#4a4a4a]">
                          {user?.username || 'Пользователь'}
                        </h3>
                        <p className="text-[14px] font-gill-bold text-[#8e8e8e]">
                          {roleToDisplay(member.role)}
                        </p>
                      </div>
                    </div>
                    {showEditButtons && (
                      <div className="relative flex-shrink-0 ml-2">
                        <button
                          onClick={() => handleMemberClick(member.id)}
                          className="flex items-center justify-center"
                        >
                          <img src="/icons/edit_role.svg" alt="edit" className="w-7 h-7" />
                        </button>

                        {/* Кнопки управления участником */}
                        {selectedMemberId === member.id && (
                          <div className="absolute top-full mt-2 right-0 bg-[#2a2a2a] rounded-lg shadow-xl z-50 min-w-[150px]">
                            <div className="flex flex-col items-center gap-2 p-2">
                              {user?.id === currentUserId &&
                              (member.role === 'руководитель' || member.role === 'admin') ? (
                                <button
                                  onClick={handleDisbandBrand}
                                  disabled={loading}
                                  className="bg-[#8b0000] hover:bg-[#6b0000] text-white px-4 py-2 rounded-full text-sm w-full font-gill-bold transition-colors disabled:opacity-50"
                                >
                                  {t('disbandBrand') || 'Распустить'}
                                </button>
                              ) : (
                                <>
                                  {member.role !== 'руководитель' && member.role !== 'admin' && (
                                    <button
                                      onClick={() => handleRemoveMember(member.id)}
                                      disabled={loading}
                                      className="bg-[#3a3a3a] hover:bg-[#2a2a2a] text-white px-4 py-2 rounded-full text-sm w-full font-gill-bold transition-colors disabled:opacity-50"
                                    >
                                      Уволить
                                    </button>
                                  )}

                                  {member.role !== 'руководитель' &&
                                    member.role !== 'admin' &&
                                    ROLE_ORDER.indexOf(member.role.toLowerCase()) > 0 && (
                                      <button
                                        onClick={() => handleDemoteMember(member.id)}
                                        disabled={loading}
                                        className="bg-[#5a5a5a] hover:bg-[#4a4a4a] text-white px-4 py-2 rounded-full text-sm w-full font-gill-bold transition-colors disabled:opacity-50"
                                      >
                                        Понизить
                                      </button>
                                    )}

                                  {member.role !== 'руководитель' &&
                                    member.role !== 'admin' &&
                                    ROLE_ORDER.indexOf(member.role.toLowerCase()) <
                                      ROLE_ORDER.indexOf('креативный директор') && (
                                      <button
                                        onClick={() => handlePromoteMember(member.id)}
                                        disabled={loading}
                                        className="bg-[#6a6a6a] hover:bg-[#5a5a5a] text-white px-4 py-2 rounded-full text-sm w-full font-gill-bold transition-colors disabled:opacity-50"
                                      >
                                        Повысить
                                      </button>
                                    )}
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center text-gray-500">{t('noMembers') || 'Нет участников'}</div>
            )}
          </div>
        </div>
      </div>

      {/* Brand Footer - показываем всем участникам бренда */}
      {brandData.BrandMembers &&
        brandData.BrandMembers.some((m) => {
          const user = m.user || m.User;
          return user && user.id === currentUserId;
        }) &&
        brandId && (
          <BrandFooter
            brandId={parseInt(brandId)}
            onSettingsClick={() => setShowEditButtons(!showEditButtons)}
          />
        )}
    </div>
  );
};
