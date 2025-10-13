import { httpClient } from './base';
import { API_ENDPOINTS } from '../config';
import type { User } from '../types';

export interface RewardResponse {
  success: boolean;
  message: string;
  newBalance: number;
  nextRewardTime?: number;
}

export interface RewardStatus {
  canClaim: boolean;
  nextReward?: {
    timestamp: number;
  };
}

export interface WelcomeModalStatus {
  hasSeenWelcomeModal: boolean;
}

export class UserApi {
  async searchUsers(searchTerm: string): Promise<User[]> {
    return httpClient.get<User[]>(`${API_ENDPOINTS.users.base}?search=${encodeURIComponent(searchTerm)}`);
  }
  
  async claimReward(language: string): Promise<RewardResponse> {
    return httpClient.post<RewardResponse>(API_ENDPOINTS.users.reward, { language });
  }
  
  async checkRewardStatus(): Promise<RewardStatus> {
    return httpClient.get<RewardStatus>(API_ENDPOINTS.users.rewardStatus);
  }
  
  async updateTradeStatus(canReceiveTrades: boolean): Promise<{ success: boolean }> {
    return httpClient.post<{ success: boolean }>(`${API_ENDPOINTS.users.base}/trade-status`, {
      canReceiveTrades
    });
  }
  
  async getTradeStatus(): Promise<{ canReceiveTrades: boolean }> {
    return httpClient.get<{ canReceiveTrades: boolean }>(`${API_ENDPOINTS.users.base}/trade-status`);
  }

  async getWelcomeModalStatus(): Promise<WelcomeModalStatus> {
    return httpClient.get<WelcomeModalStatus>(`${API_ENDPOINTS.users.base}/welcome-modal`);
  }

  async updateWelcomeModalStatus(): Promise<{ success: boolean }> {
    return httpClient.post<{ success: boolean }>(`${API_ENDPOINTS.users.base}/welcome-modal`, {
      seen: true
    });
  }
}

export const userApi = new UserApi();