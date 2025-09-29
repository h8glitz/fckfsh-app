export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const API_ENDPOINTS = {
  auth: {
    login: '/auth/telegram-login',
    profile: '/auth/profile',
    checkUser: '/auth/check-telegram-user',
  },
  users: {
    base: '/users',
    reward: '/users/claim-reward',
    rewardStatus: '/users/reward-status',
  },
  referral: {
    friends: '/referral/friends',
    code: '/referral/code',
    apply: '/referral/apply',
  },
} as const;

export const REQUEST_TIMEOUT = 30000; // 30 секунд
export const MAX_RETRY_ATTEMPTS = 2;
export const RETRY_DELAY = 5000;