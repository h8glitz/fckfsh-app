import { authFetch } from '@/services/api';
import type {
  Show,
  ShowParticipation,
  StartShowResponse,
  CompleteStageResponse,
} from '../model/types';

/**
 * Shows API client
 * Integrates with backend showService
 */
export const showsApi = {
  /**
   * Get all available shows for the user
   * @returns Promise<Show[]>
   */
  getAll: async (): Promise<Show[]> => {
    return authFetch('/shows');
  },

  /**
   * Get a single show by ID
   * @param id Show ID
   * @returns Promise<Show>
   */
  getById: async (id: number): Promise<Show> => {
    return authFetch(`/shows/${id}`);
  },

  /**
   * Start participation in a show
   * @param showId Show ID
   * @returns Promise<StartShowResponse>
   */
  startShow: async (showId: number): Promise<StartShowResponse> => {
    return authFetch(`/shows/${showId}/start`, {
      method: 'POST',
    });
  },

  /**
   * Get participation details
   * @param participationId Participation ID
   * @returns Promise<ShowParticipation>
   */
  getParticipation: async (participationId: number): Promise<ShowParticipation> => {
    return authFetch(`/shows/participation/${participationId}`);
  },

  /**
   * Complete a show stage
   * @param participationId Participation ID
   * @param captchaCompleted Whether captcha was completed
   * @returns Promise<CompleteStageResponse>
   */
  completeStage: async (
    participationId: number,
    captchaCompleted: boolean = false
  ): Promise<CompleteStageResponse> => {
    return authFetch(`/shows/participation/${participationId}/complete`, {
      method: 'POST',
      body: JSON.stringify({ captchaCompleted }),
    });
  },

  /**
   * Abandon a show participation
   * @param participationId Participation ID
   * @returns Promise<void>
   */
  abandonShow: async (participationId: number): Promise<void> => {
    return authFetch(`/shows/participation/${participationId}/abandon`, {
      method: 'POST',
    });
  },
};

