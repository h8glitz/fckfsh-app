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
      <div className="min-h-screen flex items-center justify-center bg-[#e2e2e2]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#555]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#e2e2e2] overflow-hidden relative px-8 py-6">
      <div className="max-w-md mx-auto pt-6">
        <h1 className="text-2xl font-bold mb-6 text-center">Заявки</h1>

        {error ? (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-4">
            {error}
          </div>
        ) : requests.length > 0 ? (
          <div className="space-y-3">
            {requests.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-full py-2 px-4 flex items-center justify-between mb-3 shadow-sm"
              >
                <div className="flex items-center">
                  <div className="bg-gray-600 rounded-full w-12 h-12 flex items-center justify-center mr-3 overflow-hidden">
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
                      <span className="text-white text-lg">
                        {request.user?.username.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{request.user?.username}</p>
                    <div className="bg-[#898989] rounded-full px-2 py-0.5 inline-block">
                      <span className="text-[12px] text-white">{request.user?.level} ур.</span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => handleApprove(request.id)}
                    className={`text-gray-600 ${processingId === request.id ? 'opacity-50 cursor-not-allowed' : 'hover:text-green-600'}`}
                    disabled={processingId !== null}
                  >
                    {processingId === request.id ? '⏳' : '✓'}
                  </button>
                  <button
                    onClick={() => handleReject(request.id)}
                    className={`text-gray-600 ${processingId === request.id ? 'opacity-50 cursor-not-allowed' : 'hover:text-red-600'}`}
                    disabled={processingId !== null}
                  >
                    {processingId === request.id ? '⏳' : '✕'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-500 mt-8">Нет заявок</div>
        )}
      </div>
      {brandId && (
        <BrandFooter brandId={Number(brandId)} onSettingsClick={() => console.log('Settings clicked')} />
      )}
    </div>
  );
};

