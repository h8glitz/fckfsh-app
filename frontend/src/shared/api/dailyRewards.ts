import { authFetch } from '../../services/api';

export interface DailyReward {
  id: number;
  name: string;
  description: string;
  days_required: number;
  glams_reward: number;
  sapphires_reward: number;
  is_active: boolean;
}

export interface UserStreak {
  user_id: number;
  selected_reward_id: number | null;
  current_streak: number;
  last_checkin: string | null;
  total_checkins: number;
  forgive_used: boolean;
  reward_claimed: boolean;
  streak_started_at: string | null;
  DailyReward?: DailyReward | null;
}

export interface StreakResponse {
  success: boolean;
  streak: UserStreak;
  canCheckIn?: boolean;
  missedDays?: number;
  canForgive?: boolean;
  message?: string;
}

export interface CheckInResponse {
  success: boolean;
  message: string;
  streak: UserStreak;
  rewardEarned?: boolean;
  streakReset?: boolean;
}

class DailyRewardsAPI {
  // Получить доступные награды
  async getAvailableRewards(): Promise<{ success: boolean; rewards: DailyReward[] }> {
    try {
      const response = await authFetch('/daily-rewards/rewards');
      return response;
    } catch (error) {
      console.error('Error fetching rewards:', error);
      throw error;
    }
  }

  // Получить текущий стрик пользователя
  async getUserStreak(): Promise<StreakResponse> {
    try {
      const response = await authFetch('/daily-rewards/streak');
      return response;
    } catch (error) {
      console.error('Error fetching streak:', error);
      throw error;
    }
  }

  // Выбрать награду
  async selectReward(rewardId: number): Promise<{ success: boolean; message: string; streak: UserStreak }> {
    try {
      const response = await authFetch('/daily-rewards/select-reward', {
        method: 'POST',
        body: JSON.stringify({ rewardId })
      });
      return response;
    } catch (error) {
      console.error('Error selecting reward:', error);
      throw error;
    }
  }

  // Выполнить check-in
  async checkIn(useForgive: boolean = false): Promise<CheckInResponse> {
    try {
      const response = await authFetch('/daily-rewards/check-in', {
        method: 'POST',
        body: JSON.stringify({ useForgive })
      });
      return response;
    } catch (error) {
      console.error('Error during check-in:', error);
      throw error;
    }
  }

  // Использовать прощение
  async useForgiveness(): Promise<{ success: boolean; message: string; streak: UserStreak }> {
    try {
      const response = await authFetch('/daily-rewards/use-forgiveness', {
        method: 'POST'
      });
      return response;
    } catch (error) {
      console.error('Error using forgiveness:', error);
      throw error;
    }
  }

  // Забрать награду
  async claimReward(rewardId: number): Promise<{ success: boolean; message: string; reward?: any }> {
    try {
      const response = await authFetch('/daily-rewards/claim-reward', {
        method: 'POST',
        body: JSON.stringify({ rewardId })
      });
      return response;
    } catch (error) {
      console.error('Error claiming reward:', error);
      throw error;
    }
  }
}

export default new DailyRewardsAPI();
