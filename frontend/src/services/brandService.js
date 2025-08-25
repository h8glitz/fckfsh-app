import { authFetch } from './apiUtils';

export const brandService = {
  getAllBrands: async () => {
    return await authFetch('/brands');
  },
  
  getUserBrands: async () => {
    return await authFetch('/brands/user');
  },
  
  getBrandById: async (brandId) => {
    return await authFetch(`/brands/${brandId}`);
  },
  
  checkBrandRequestStatus: async (brandId) => {
    return await authFetch(`/brands/${brandId}/request-status`);
  },
  
  createBrand: async (brandData) => {
    const formData = new FormData();
    formData.append('name', brandData.name);
    formData.append('description', brandData.description);
    formData.append('category', brandData.category);
    formData.append('isPrivate', brandData.isPrivate);
    
    if (brandData.logo) {
      formData.append('logo', brandData.logo);
    }
    
    return await authFetch('/brands', {
      method: 'POST',
      body: formData
    });
  },
  
  updateBrand: async (brandId, brandData) => {
    const formData = new FormData();
    Object.keys(brandData).forEach(key => {
      if (brandData[key] !== undefined && brandData[key] !== null) {
        formData.append(key, brandData[key]);
      }
    });
    
    return await authFetch(`/brands/${brandId}`, {
      method: 'PUT',
      body: formData
    });
  },
  
  deleteBrand: async (brandId) => {
    return await authFetch(`/brands/${brandId}`, { method: 'DELETE' });
  },
  
  getBrandStats: async (brandId) => {
    return await authFetch(`/brands/${brandId}/stats`);
  },
  
  inviteUser: async (brandId, userId, role) => {
    return await authFetch(`/brands/${brandId}/invite`, {
      method: 'POST',
      body: JSON.stringify({ userId, role })
    });
  },
  
  getBrandInvites: async (brandId) => {
    return await authFetch(`/brands/${brandId}/invites`);
  },
  
  acceptInvite: async (inviteId) => {
    return await authFetch(`/brands/invites/${inviteId}/accept`, { method: 'POST' });
  },
  
  rejectInvite: async (inviteId) => {
    return await authFetch(`/brands/invites/${inviteId}/reject`, { method: 'POST' });
  },
  
  leaveBrand: async (brandId) => {
    return await authFetch(`/brands/${brandId}/leave`, { method: 'POST' });
  },
  
  improveBrandStat: async (brandId, statType, amount) => {
    return await authFetch(`/brands/${brandId}/improve-stat`, {
      method: 'POST',
      body: JSON.stringify({ statType, amount })
    });
  },
  
  generateBrandReferralLink: async (brandId, role = 'member') => {
    return await authFetch(`/brands/${brandId}/generate-referral-link`, {
      method: 'POST',
      body: JSON.stringify({ role })
    });
  },
  
  processBrandReferralLink: async (referralCode) => {
    return await authFetch('/brands/process-brand-referral', {
      method: 'POST',
      body: JSON.stringify({ referralCode })
    });
  },
  
  requestJoinBrand: async (brandId, userId) => {
    return await authFetch(`/brands/${brandId}/request-join`, {
      method: 'POST',
      body: JSON.stringify({ userId })
    });
  },

  approveMemberRequest: async (inviteId) => {
    return await authFetch(`/brands/invites/${inviteId}/approve`, {
      method: 'POST'
    });
  },

  rejectMemberRequest: async (inviteId) => {
    return await authFetch(`/brands/invites/${inviteId}/reject`, {
      method: 'POST'
    });
  },

  removeMember: async (memberId) => {
    return await authFetch(`/brands/members/${memberId}`, {
      method: 'DELETE'
    });
  },

  promoteMember: async (memberId, role) => {
    return await authFetch(`/brands/members/${memberId}/promote`, {
      method: 'PUT',
      body: JSON.stringify({ role })
    });
  }
};

export default brandService;