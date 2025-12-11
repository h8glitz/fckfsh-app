/**
 * Brand API Client
 *
 * Handles all brand-related API calls
 */

import { authFetch } from '@/services/api';
import type {
  Brand,
  BrandMember,
  BrandInvite,
  CreateBrandData,
  UpdateBrandData,
} from '../model/types';

export const brandApi = {
  /**
   * Get all brands
   */
  async getAll(): Promise<Brand[]> {
    console.log('🌐 [brandApi] getAll: отправка запроса к /brands');
    const result = await authFetch<Brand[]>('/brands');
    console.log('✅ [brandApi] getAll: получен ответ:', result);
    console.log('📊 [brandApi] getAll: количество:', result?.length || 0);
    return result;
  },

  /**
   * Get brand by ID
   */
  async getById(id: number): Promise<Brand> {
    return authFetch(`/brands/${id}`);
  },

  /**
   * Create new brand
   */
  async create(data: CreateBrandData): Promise<Brand> {
    const idempotencyKey = `brand-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('description', data.description);
    if (data.logo) {
      formData.append('logo', data.logo);
    }

    return authFetch('/brands', {
      method: 'POST',
      body: formData,
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
    });
  },

  /**
   * Update brand
   */
  async update(id: number, data: UpdateBrandData): Promise<Brand> {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.description) formData.append('description', data.description);
    if (data.logo) formData.append('logo', data.logo);

    return authFetch(`/brands/${id}`, {
      method: 'PUT',
      body: formData,
    });
  },

  /**
   * Delete brand
   */
  async delete(id: number): Promise<void> {
    return authFetch(`/brands/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Get brand members
   */
  async getMembers(brandId: number): Promise<BrandMember[]> {
    return authFetch(`/brands/${brandId}/members`);
  },

  /**
   * Invite user to brand
   */
  async inviteMember(brandId: number, userId: number, message?: string): Promise<BrandInvite> {
    return authFetch(`/brands/${brandId}/invite`, {
      method: 'POST',
      body: JSON.stringify({ userId, message }),
    });
  },

  /**
   * Accept brand invite
   */
  async acceptInvite(inviteId: number): Promise<void> {
    return authFetch(`/brands/invites/${inviteId}/accept`, {
      method: 'POST',
    });
  },

  /**
   * Reject brand invite
   */
  async rejectInvite(inviteId: number): Promise<void> {
    return authFetch(`/brands/invites/${inviteId}/reject`, {
      method: 'POST',
    });
  },

  /**
   * Remove member from brand
   */
  async removeMember(memberId: number): Promise<void> {
    return authFetch(`/brands/member/${memberId}`, {
      method: 'DELETE',
    });
  },

  /**
   * Update member role
   */
  async updateMemberRole(memberId: number, role: string): Promise<BrandMember> {
    return authFetch(`/brands/member/${memberId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },

  /**
   * Promote member (для обратной совместимости)
   */
  async promoteMember(memberId: number, role: string): Promise<BrandMember> {
    return authFetch(`/brands/member/${memberId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    });
  },

  /**
   * Get brand stats
   */
  async getStats(brandId: number): Promise<any> {
    return authFetch(`/brands/${brandId}/stats`);
  },

  /**
   * Get brand stats (alias for compatibility)
   */
  async getBrandStats(brandId: number): Promise<any> {
    return this.getStats(brandId);
  },

  /**
   * Get brand member levels
   */
  async getBrandMemberLevels(_brandId: number): Promise<any[]> {
    // Временно возвращаем пустой массив, т.к. этого эндпоинта нет на бэке
    return Promise.resolve([]);
  },

  /**
   * Request to join a brand
   */
  async requestJoinBrand(brandId: number): Promise<void> {
    // Используем brandId как часть ключа идемпотентности
    // Это обеспечит что один пользователь может отправить только одну заявку на конкретный бренд
    const idempotencyKey = `join-brand-${brandId}`;

    return authFetch('/brands/join-request', {
      method: 'POST',
      body: JSON.stringify({ brandId }),
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
    });
  },

  /**
   * Check if user has an active request to join the brand
   */
  async checkBrandRequestStatus(brandId: number): Promise<{ hasActiveRequest: boolean }> {
    return authFetch(`/brands/request-status/${brandId}`);
  },

  /**
   * Get brand invites (for brand owners)
   */
  async getBrandInvites(brandId: number): Promise<BrandInvite[]> {
    return authFetch(`/brands/${brandId}/invites`);
  },

  /**
   * Approve member request
   */
  async approveMemberRequest(inviteId: number): Promise<void> {
    return authFetch(`/brands/invite/${inviteId}/approve`, {
      method: 'POST',
    });
  },

  /**
   * Reject member request
   */
  async rejectMemberRequest(inviteId: number): Promise<void> {
    return authFetch(`/brands/invite/${inviteId}/reject-request`, {
      method: 'POST',
    });
  },

  /**
   * Get user's brand invites
   */
  async getUserInvites(): Promise<BrandInvite[]> {
    return authFetch('/brands/invites');
  },

  /**
   * Get user's brands (as owner or member)
   */
  async getUserBrands(): Promise<Brand[]> {
    return authFetch('/brands/user');
  },

  /**
   * Get brands user is subscribed to
   */
  async getSubscribedBrands(): Promise<Brand[]> {
    return authFetch('/brands/subscriptions');
  },

  /**
   * Subscribe to a brand
   */
  async subscribeToBrand(brandId: number): Promise<void> {
    return authFetch(`/brands/${brandId}/subscribe`, {
      method: 'POST',
    });
  },

  /**
   * Unsubscribe from a brand
   */
  async unsubscribeFromBrand(brandId: number): Promise<void> {
    return authFetch(`/brands/${brandId}/unsubscribe`, {
      method: 'POST',
    });
  },

  /**
   * Get subscription status for a brand
   */
  async getSubscriptionStatus(brandId: number): Promise<{ subscribed: boolean }> {
    return authFetch(`/brands/${brandId}/subscription`);
  },
};
