/**
 * MemberRequestPage Component
 *
 * Page to view and manage brand member requests (for brand leaders)
 */

import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { brandApi } from '../api/brandApi';
import { BrandFooter } from './BrandFooter';

interface BrandRequest {
  id: number;
  userId: number;
  user?: {
    id: number;
    username: string;
    avatar?: string;
    level?: number;
  };
}

export const MemberRequestPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { brandId: urlBrandId } = useParams();
  const [requests, setRequests] = useState<BrandRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<number | null>(null);

  // Получаем ID бренда из разных источников
  const urlParams = new URLSearchParams(location.search);
  const queryBrandId = urlParams.get('brandId');
  const brandId = urlBrandId || queryBrandId || (location.state as any)?.brandId;

  useEffect(() => {
    const checkUserPermission = async () => {
      if (!brandId) {
        setError('Не указан ID бренда');
        setLoading(false);
        return;
      }

      try {
        // Получаем бренды пользователя
        const userBrands = await brandApi.getUserBrands();

        // Ищем текущий бренд среди брендов пользователя
        const currentBrand = userBrands.find((b) => b.id.toString() === brandId.toString());

        if (!currentBrand) {
          setError('У вас нет доступа к этому бренду');
          setLoading(false);
          return;
        }

        // Проверяем роль пользователя
        const role = (currentBrand as any).role;

        // Если пользователь не руководитель и не админ
        if (role !== 'руководитель' && role !== 'admin') {
          // Перенаправляем пользователя на страницу бренда
          navigate(`/brand/${brandId}`);
          return;
        }

        // Если все проверки пройдены, загружаем заявки
        fetchBrandRequests();
      } catch (err) {
        console.error('Ошибка при проверке прав доступа:', err);
        setError('Ошибка при проверке прав доступа');
        setLoading(false);
      }
    };

    checkUserPermission();
  }, [brandId, navigate]);

  const fetchBrandRequests = async () => {
    if (!brandId) {
      setError('Не указан ID бренда');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Получаем заявки для бренда
      const invitesData = await brandApi.getBrandInvites(Number(brandId));

      // Фильтруем только заявки со статусом 'pending'
      const pendingRequests = invitesData
        .filter((invite) => invite.status === 'pending')
        .map((invite) => ({
          id: invite.id,
          userId: (invite as any).user?.id || (invite as any).userId,
          user: {
            id: (invite as any).user?.id || (invite as any).userId,
            username: (invite as any).user?.username || 'Пользователь',
            level: (invite as any).user?.level || 1,
            avatar: (invite as any).user?.avatar || null,
          },
        }));

      setRequests(pendingRequests);
      setLoading(false);
    } catch (err) {
      console.error('Ошибка при загрузке заявок:', err);
      setError('Не удалось загрузить заявки');
      setLoading(false);
    }
  };

  const handleApprove = async (inviteId: number) => {
    if (processingId) return; // Защита от двойного клика

    try {
      setProcessingId(inviteId);
      await brandApi.approveMemberRequest(inviteId);
      // Обновляем список заявок, удаляя принятую
      setRequests(requests.filter((req) => req.id !== inviteId));
      setProcessingId(null);
    } catch (err) {
      console.error(`Ошибка при одобрении заявки ${inviteId}:`, err);
      setError('Не удалось одобрить заявку');
      setProcessingId(null);
    }
  };

  const handleReject = async (inviteId: number) => {
    if (processingId) return; // Защита от двойного клика

    try {
      setProcessingId(inviteId);
      await brandApi.rejectMemberRequest(inviteId);
      // Обновляем список заявок, удаляя отклоненную
      setRequests(requests.filter((req) => req.id !== inviteId));
      setProcessingId(null);
    } catch (err) {
      console.error(`Ошибка при отклонении заявки ${inviteId}:`, err);
      setError('Не удалось отклонить заявку');
      setProcessingId(null);
    }
  };

  if (loading && requests.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ui-page-bg">
        <div className="animate-spin rounded-full h-[48px] w-[48px] border-b-2 border-neutral-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ui-page-bg overflow-hidden relative px-xl py-lg">
      <div className="max-w-md mx-auto pt-lg">
        <h1 className="text-2xl font-bold mb-lg text-center">Заявки</h1>

        {error ? (
          <div className="bg-neutral-100 border-2 border-brand-error text-brand-error-dark p-md rounded-md mb-md">{error}</div>
        ) : requests.length > 0 ? (
          <div className="flex flex-col gap-[12px]">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-bg-surface rounded-full py-sm px-md flex items-center justify-between mb-[12px] shadow-small"
              >
                <div className="flex items-center">
                  <div className="bg-neutral-600 rounded-full w-[48px] h-[48px] flex items-center justify-center mr-[12px] overflow-hidden">
                    {request.user?.avatar ? (
                      <img
                        src={
                          request.user.avatar.startsWith('/avatars/')
                            ? `${import.meta.env.VITE_API_URL}${request.user.avatar}`
                            : request.user.avatar
                        }
                        alt={`${request.user.username} avatar`}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <span className="text-text-inverse text-lg">
                        {request.user?.username.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{request.user?.username}</p>
                    <div className="bg-neutral-600 rounded-full px-sm py-[2px] inline-block">
                      <span className="text-xs text-text-inverse">{request.user?.level} ур.</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-[12px]">
                  <button
                    onClick={() => handleApprove(request.id)}
                    className={`text-neutral-600 ${processingId === request.id ? 'opacity-50 cursor-not-allowed' : 'hover:text-brand-success'}`}
                    disabled={processingId !== null}
                  >
                    {processingId === request.id ? '⏳' : '✓'}
                  </button>
                  <button
                    onClick={() => handleReject(request.id)}
                    className={`text-neutral-600 ${processingId === request.id ? 'opacity-50 cursor-not-allowed' : 'hover:text-brand-error'}`}
                    disabled={processingId !== null}
                  >
                    {processingId === request.id ? '⏳' : '✕'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-neutral-500 mt-xl">Нет заявок</div>
        )}
      </div>
      {brandId && (
        <BrandFooter
          brandId={Number(brandId)}
          onSettingsClick={() => console.log('Settings clicked')}
        />
      )}
    </div>
  );
};
