import { apiClient } from '@/shared/api/client';
import type {
  Show,
  ShowDetails,
  ShowFilters,
  ShowsResponse,
  CreateShowDto,
  UpdateShowDto,
  ShowStage,
  ShowParticipant,
  ShowResult,
  Leaderboard,
  ParticipantStats
} from '../model/types';

class ShowApi {
  private readonly baseUrl = '/api/shows';

  // Получить список показов с фильтрами
  async getShows(filters?: ShowFilters): Promise<ShowsResponse> {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, String(value));
        }
      });
    }

    const response = await apiClient.get(`${this.baseUrl}?${params}`);
    return response.data;
  }

  // Получить детальную информацию о показе
  async getShowById(showId: number): Promise<ShowDetails> {
    const response = await apiClient.get(`${this.baseUrl}/${showId}`);
    return response.data;
  }

  // Создать новый показ (только для админов/брендов)
  async createShow(data: CreateShowDto): Promise<Show> {
    const response = await apiClient.post(this.baseUrl, data);
    return response.data;
  }

  // Обновить показ (только для админов/брендов)
  async updateShow(showId: number, data: UpdateShowDto): Promise<Show> {
    const response = await apiClient.patch(`${this.baseUrl}/${showId}`, data);
    return response.data;
  }

  // Удалить показ (только для админов)
  async deleteShow(showId: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${showId}`);
  }

  // Получить стадии показа
  async getShowStages(showId: number): Promise<ShowStage[]> {
    const response = await apiClient.get(`${this.baseUrl}/${showId}/stages`);
    return response.data;
  }

  // Получить конкретную стадию
  async getStageById(showId: number, stageId: number): Promise<ShowStage> {
    const response = await apiClient.get(`${this.baseUrl}/${showId}/stages/${stageId}`);
    return response.data;
  }

  // Участвовать в показе
  async joinShow(showId: number): Promise<ShowParticipant> {
    const response = await apiClient.post(`${this.baseUrl}/${showId}/join`);
    return response.data;
  }

  // Покинуть показ
  async leaveShow(showId: number): Promise<void> {
    await apiClient.post(`${this.baseUrl}/${showId}/leave`);
  }

  // Получить информацию об участии текущего пользователя
  async getMyParticipation(showId: number): Promise<ShowParticipant | null> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/${showId}/my-participation`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // Отправить результат стадии
  async submitStageResult(
    showId: number,
    stageId: number,
    data: { score: number; answers?: any }
  ): Promise<{ score: number; isCorrect: boolean }> {
    const response = await apiClient.post(
      `${this.baseUrl}/${showId}/stages/${stageId}/submit`,
      data
    );
    return response.data;
  }

  // Получить лидерборд показа
  async getLeaderboard(showId: number, limit = 100): Promise<Leaderboard> {
    const response = await apiClient.get(
      `${this.baseUrl}/${showId}/leaderboard?limit=${limit}`
    );
    return response.data;
  }

  // Получить результаты показа
  async getShowResults(showId: number): Promise<ShowResult[]> {
    const response = await apiClient.get(`${this.baseUrl}/${showId}/results`);
    return response.data;
  }

  // Получить статистику пользователя по показам
  async getUserShowStats(userId?: number): Promise<ParticipantStats> {
    const url = userId
      ? `${this.baseUrl}/stats/user/${userId}`
      : `${this.baseUrl}/stats/my`;
    const response = await apiClient.get(url);
    return response.data;
  }

  // Получить активные показы
  async getActiveShows(): Promise<Show[]> {
    const response = await apiClient.get(`${this.baseUrl}/active`);
    return response.data;
  }

  // Получить предстоящие показы
  async getUpcomingShows(): Promise<Show[]> {
    const response = await apiClient.get(`${this.baseUrl}/upcoming`);
    return response.data;
  }

  // Получить показы бренда
  async getBrandShows(brandId: number): Promise<Show[]> {
    const response = await apiClient.get(`${this.baseUrl}/brand/${brandId}`);
    return response.data;
  }

  // Получить показы, в которых участвует пользователь
  async getMyShows(): Promise<Show[]> {
    const response = await apiClient.get(`${this.baseUrl}/my`);
    return response.data;
  }

  // Проверить, может ли пользователь участвовать в показе
  async checkEligibility(showId: number): Promise<{
    eligible: boolean;
    reason?: string;
  }> {
    const response = await apiClient.get(`${this.baseUrl}/${showId}/check-eligibility`);
    return response.data;
  }

  // Получить следующую стадию для участника
  async getNextStage(showId: number): Promise<ShowStage | null> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/${showId}/next-stage`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }
}

export const showApi = new ShowApi();