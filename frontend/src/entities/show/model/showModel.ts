import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { showApi } from '../api/showApi';
import { ShowStatus } from './types';
import type {
  Show,
  ShowDetails,
  ShowFilters,
  ShowParticipant,
  ShowStage,
  ShowResult,
  Leaderboard
} from './types';

interface ShowStore {
  // State
  shows: Show[];
  currentShow: ShowDetails | null;
  myParticipation: ShowParticipant | null;
  currentStage: ShowStage | null;
  leaderboard: Leaderboard | null;
  results: ShowResult[];
  loading: boolean;
  error: string | null;
  filters: ShowFilters;

  // Actions - Загрузка данных
  loadShows: (filters?: ShowFilters) => Promise<void>;
  loadShowById: (showId: number) => Promise<void>;
  loadMyParticipation: (showId: number) => Promise<void>;
  loadLeaderboard: (showId: number) => Promise<void>;
  loadResults: (showId: number) => Promise<void>;
  loadActiveShows: () => Promise<void>;
  loadUpcomingShows: () => Promise<void>;
  loadMyShows: () => Promise<void>;

  // Actions - Участие
  joinShow: (showId: number) => Promise<void>;
  leaveShow: (showId: number) => Promise<void>;
  submitStageResult: (showId: number, stageId: number, score: number, answers?: any) => Promise<void>;

  // Actions - Управление состоянием
  setCurrentShow: (show: ShowDetails | null) => void;
  setCurrentStage: (stage: ShowStage | null) => void;
  setFilters: (filters: ShowFilters) => void;
  clearError: () => void;
  reset: () => void;

  // Селекторы
  getShowById: (showId: number) => Show | undefined;
  getActiveStage: () => ShowStage | null;
  getUserRank: () => number | null;
  canJoinShow: (showId: number) => boolean;
}

const initialState = {
  shows: [],
  currentShow: null,
  myParticipation: null,
  currentStage: null,
  leaderboard: null,
  results: [],
  loading: false,
  error: null,
  filters: {}
};

export const useShowStore = create<ShowStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // Загрузка списка показов
      loadShows: async (filters) => {
        set({ loading: true, error: null });
        try {
          const response = await showApi.getShows(filters || get().filters);
          set({ shows: response.shows, loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Загрузка детальной информации о показе
      loadShowById: async (showId) => {
        set({ loading: true, error: null });
        try {
          const show = await showApi.getShowById(showId);
          set({ currentShow: show, loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Загрузка информации об участии
      loadMyParticipation: async (showId) => {
        try {
          const participation = await showApi.getMyParticipation(showId);
          set({ myParticipation: participation });
          
          // Если есть участие, загружаем текущую стадию
          if (participation) {
            const nextStage = await showApi.getNextStage(showId);
            set({ currentStage: nextStage });
          }
        } catch (error: any) {
          console.error('Ошибка загрузки участия:', error);
        }
      },

      // Загрузка лидерборда
      loadLeaderboard: async (showId) => {
        try {
          const leaderboard = await showApi.getLeaderboard(showId);
          set({ leaderboard });
        } catch (error: any) {
          console.error('Ошибка загрузки лидерборда:', error);
        }
      },

      // Загрузка результатов
      loadResults: async (showId) => {
        try {
          const results = await showApi.getShowResults(showId);
          set({ results });
        } catch (error: any) {
          console.error('Ошибка загрузки результатов:', error);
        }
      },

      // Загрузка активных показов
      loadActiveShows: async () => {
        set({ loading: true, error: null });
        try {
          const shows = await showApi.getActiveShows();
          set({ shows, loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
        }
      },

      // Загрузка предстоящих показов
      loadUpcomingShows: async () => {
        set({ loading: true, error: null });
        try {
          const shows = await showApi.getUpcomingShows();
          set({ shows, loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
        }
      },

      // Загрузка показов пользователя
      loadMyShows: async () => {
        set({ loading: true, error: null });
        try {
          const shows = await showApi.getMyShows();
          set({ shows, loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
        }
      },

      // Присоединиться к показу
      joinShow: async (showId) => {
        set({ loading: true, error: null });
        try {
          const participation = await showApi.joinShow(showId);
          set({ myParticipation: participation, loading: false });
          
          // Обновляем информацию о показе
          await get().loadShowById(showId);
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Покинуть показ
      leaveShow: async (showId) => {
        set({ loading: true, error: null });
        try {
          await showApi.leaveShow(showId);
          set({ myParticipation: null, currentStage: null, loading: false });
          
          // Обновляем информацию о показе
          await get().loadShowById(showId);
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Отправить результат стадии
      submitStageResult: async (showId, stageId, score, answers) => {
        set({ loading: true, error: null });
        try {
          await showApi.submitStageResult(showId, stageId, { score, answers });
          
          // Обновляем участие и загружаем следующую стадию
          await get().loadMyParticipation(showId);
          await get().loadLeaderboard(showId);
          
          set({ loading: false });
        } catch (error: any) {
          set({ error: error.message, loading: false });
          throw error;
        }
      },

      // Установить текущий показ
      setCurrentShow: (show) => set({ currentShow: show }),

      // Установить текущую стадию
      setCurrentStage: (stage) => set({ currentStage: stage }),

      // Установить фильтры
      setFilters: (filters) => set({ filters }),

      // Очистить ошибку
      clearError: () => set({ error: null }),

      // Сбросить состояние
      reset: () => set(initialState),

      // Селекторы
      getShowById: (showId) => {
        return get().shows.find(show => show.id === showId);
      },

      getActiveStage: () => {
        const { currentStage, myParticipation } = get();
        if (!currentStage || !myParticipation) return null;
        
        return currentStage.isActive ? currentStage : null;
      },

      getUserRank: () => {
        const { leaderboard, myParticipation } = get();
        if (!leaderboard || !myParticipation) return null;
        
        const entry = leaderboard.entries.find(
          e => e.userId === myParticipation.userId
        );
        return entry?.position || null;
      },

      canJoinShow: (showId) => {
        const show = get().getShowById(showId);
        if (!show) return false;
        
        return show.status === ShowStatus.ACTIVE || show.status === ShowStatus.UPCOMING;
      }
    }),
    {
      name: 'show-store'
    }
  )
);

// Экспорт для обратной совместимости
export const showModel = {
  store: useShowStore,
  actions: {
    loadShows: (filters?: ShowFilters) => useShowStore.getState().loadShows(filters),
    loadShowById: (showId: number) => useShowStore.getState().loadShowById(showId),
    joinShow: (showId: number) => useShowStore.getState().joinShow(showId),
    leaveShow: (showId: number) => useShowStore.getState().leaveShow(showId),
    submitStageResult: (showId: number, stageId: number, score: number, answers?: any) => 
      useShowStore.getState().submitStageResult(showId, stageId, score, answers),
  },
  selectors: {
    getShowById: (showId: number) => useShowStore.getState().getShowById(showId),
    getActiveStage: () => useShowStore.getState().getActiveStage(),
    getUserRank: () => useShowStore.getState().getUserRank(),
    canJoinShow: (showId: number) => useShowStore.getState().canJoinShow(showId),
  }
};