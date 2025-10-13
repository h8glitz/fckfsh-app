import { useState, useCallback, useEffect } from 'react';
import { showsApi } from '../api/showsApi';
import type { ShowParticipation, ShowStage } from './types';

export interface UseShowStageReturn {
  participation: ShowParticipation | null;
  currentStageData: ShowStage | null;
  loading: boolean;
  error: string | null;
  timeRemaining: number;
  isWaiting: boolean;
  isCompletionWindow: boolean;
  completionTimeRemaining: number;
  canComplete: boolean;
  completeStage: (captchaCompleted?: boolean) => Promise<void>;
  abandon: () => Promise<void>;
  refetch: () => Promise<void>;
}

/**
 * Hook for managing show participation and stage completion
 * Handles timer countdown and stage progression
 * 
 * @param participationId Participation ID
 */
export const useShowStage = (participationId: number): UseShowStageReturn => {
  const [participation, setParticipation] = useState<ShowParticipation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isCompletionWindow, setIsCompletionWindow] = useState(false);
  const [completionTimeRemaining, setCompletionTimeRemaining] = useState(0);
  const [canComplete, setCanComplete] = useState(false);

  const loadParticipation = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await showsApi.getParticipation(participationId);
      
      if (data.timeExpired) {
        setError('Time expired for this show');
        return;
      }

      setParticipation(data);

      // Check if we're in waiting period
      if (data.stageStartTime) {
        const stageStart = new Date(data.stageStartTime);
        const now = new Date();
        
        if (now < stageStart) {
          setIsWaiting(true);
        } else {
          setCanComplete(true);
        }
      }
    } catch (err: any) {
      console.error('Error loading participation:', err);
      setError(err.message || 'Failed to load participation');
    } finally {
      setLoading(false);
    }
  }, [participationId]);

  // Timer update logic
  useEffect(() => {
    if (!participation || !participation.stageStartTime) return;

    const interval = setInterval(() => {
      const stageStart = new Date(participation.stageStartTime!);
      const now = new Date();
      
      if (isWaiting) {
        // Waiting period
        if (now >= stageStart) {
          setIsWaiting(false);
          setIsCompletionWindow(true);
          setCompletionTimeRemaining(180); // 3 minutes to complete
          setCanComplete(true);
        } else {
          const waitTime = Math.ceil((stageStart.getTime() - now.getTime()) / 1000);
          setTimeRemaining(waitTime);
        }
      } else if (isCompletionWindow) {
        // Completion window (3 minutes after waiting)
        if (completionTimeRemaining <= 0) {
          setError('Time to complete stage expired!');
        } else {
          setCompletionTimeRemaining((prev) => prev - 1);
        }
      } else {
        // Active stage
        const stageEnd = new Date(stageStart);
        stageEnd.setMinutes(stageEnd.getMinutes() + (participation.Show?.stageTimeMinutes || 3));
        
        if (now >= stageEnd) {
          setError('Stage time expired');
        } else {
          const remaining = Math.ceil((stageEnd.getTime() - now.getTime()) / 1000);
          setTimeRemaining(remaining);
          setCanComplete(true);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [participation, isWaiting, isCompletionWindow, completionTimeRemaining]);

  const completeStage = useCallback(async (captchaCompleted: boolean = false) => {
    if (!canComplete) {
      throw new Error('Cannot complete stage at this time');
    }

    try {
      setLoading(true);
      const result = await showsApi.completeStage(participationId, captchaCompleted);
      
      if (result.reward) {
        // Show completed - return result
        return result;
      } else {
        // Stage completed - reload participation
        await loadParticipation();
        setIsCompletionWindow(false);
        setCompletionTimeRemaining(0);
        setCanComplete(false);
      }
    } catch (err: any) {
      console.error('Error completing stage:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [participationId, canComplete, loadParticipation]);

  const abandon = useCallback(async () => {
    try {
      setLoading(true);
      await showsApi.abandonShow(participationId);
    } catch (err: any) {
      console.error('Error abandoning show:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [participationId]);

  useEffect(() => {
    loadParticipation();
  }, [loadParticipation]);

  const currentStageData = participation?.currentStageInfo || 
    participation?.Show?.ShowStages?.find(
      (stage) => stage.stageNumber === participation.currentStage
    ) || null;

  return {
    participation,
    currentStageData,
    loading,
    error,
    timeRemaining,
    isWaiting,
    isCompletionWindow,
    completionTimeRemaining,
    canComplete,
    completeStage,
    abandon,
    refetch: loadParticipation,
  };
};

