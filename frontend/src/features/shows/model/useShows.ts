import { useState, useCallback, useEffect } from 'react';
import { showService } from '@/services/api';
import { useAuth } from '@/features/auth';
import { ShowState, Show, ShowParticipation, ShowStage } from './types';

export const useShows = () => {
  const { user } = useAuth();
  const [state, setState] = useState<ShowState>({
    shows: [],
    selectedShow: null,
    currentParticipation: null,
    currentStage: null,
    leaderboard: [],
    isLoading: false,
    error: null,
  });

  // Загрузка списка показов
  const loadShows = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // TODO: Интеграция с API
      // const shows = await showService.getShows();
      
      setState(prev => ({
        ...prev,
        shows: [],
        isLoading: false,
      }));
    } catch (error) {
      console.error('Ошибка загрузки показов:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось загрузить список показов',
      }));
    }
  }, []);

  // Выбор показа
  const selectShow = useCallback(async (show: Show) => {
    try {
      setState(prev => ({ 
        ...prev, 
        selectedShow: show,
        isLoading: true,
        error: null,
      }));
      
      // Загружаем информацию об участии
      // TODO: Интеграция с API
      // const participation = await showService.getParticipation(show.id);
      // const currentStage = await showService.getCurrentStage(show.id);
      
      setState(prev => ({
        ...prev,
        currentParticipation: null,
        currentStage: null,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Ошибка загрузки информации о показе:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось загрузить информацию о показе',
      }));
    }
  }, []);

  // Присоединиться к показу
  const joinShow = useCallback(async (showId: number) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // TODO: Интеграция с API
      // const participation = await showService.joinShow(showId);
      
      setState(prev => ({
        ...prev,
        currentParticipation: null,
        isLoading: false,
      }));
      
      // Перезагружаем информацию о показе
      if (state.selectedShow?.id === showId) {
        await selectShow(state.selectedShow);
      }
    } catch (error) {
      console.error('Ошибка присоединения к показу:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось присоединиться к показу',
      }));
    }
  }, [state.selectedShow, selectShow]);

  // Отправка результата этапа
  const submitStageResult = useCallback(async (stageId: number, score: number) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // TODO: Интеграция с API
      // await showService.submitStageResult(stageId, score);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
      }));
      
      // Перезагружаем информацию о показе
      if (state.selectedShow) {
        await selectShow(state.selectedShow);
      }
    } catch (error) {
      console.error('Ошибка отправки результата:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось отправить результат',
      }));
    }
  }, [state.selectedShow, selectShow]);

  // Загрузка таблицы лидеров
  const loadLeaderboard = useCallback(async (showId: number) => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // TODO: Интеграция с API
      // const leaderboard = await showService.getLeaderboard(showId);
      
      setState(prev => ({
        ...prev,
        leaderboard: [],
        isLoading: false,
      }));
    } catch (error) {
      console.error('Ошибка загрузки таблицы лидеров:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось загрузить таблицу лидеров',
      }));
    }
  }, []);

  // Переход к следующему этапу
  const goToNextStage = useCallback(async () => {
    if (!state.currentParticipation || !state.selectedShow) return;
    
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // TODO: Интеграция с API
      // const nextStage = await showService.getNextStage(
      //   state.selectedShow.id,
      //   state.currentParticipation.currentStage + 1
      // );
      
      setState(prev => ({
        ...prev,
        currentStage: null,
        isLoading: false,
      }));
    } catch (error) {
      console.error('Ошибка перехода к следующему этапу:', error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Не удалось перейти к следующему этапу',
      }));
    }
  }, [state.currentParticipation, state.selectedShow]);

  // Загрузка при монтировании
  useEffect(() => {
    loadShows();
  }, [loadShows]);

  return {
    ...state,
    
    // Actions
    loadShows,
    selectShow,
    joinShow,
    submitStageResult,
    loadLeaderboard,
    goToNextStage,
  };
};