import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useShowStage } from '../model/useShowStage';
import { CaptchaChallenge } from './CaptchaChallenge';

/**
 * ShowStagePage - Active show participation with stage progression
 * Visual design from legacy ShowStage.jsx
 */
export const ShowStagePage: React.FC = () => {
  const { participationId } = useParams<{ participationId: string }>();
  const navigate = useNavigate();
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaCompleted, setCaptchaCompleted] = useState(false);

  const {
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
  } = useShowStage(Number(participationId));

  useEffect(() => {
    if (participation?.needsCaptcha && !captchaCompleted) {
      setShowCaptcha(true);
    }
  }, [participation, captchaCompleted]);

  useEffect(() => {
    if (error && error.includes('expired')) {
      alert(error);
      navigate('/shows');
    }
  }, [error, navigate]);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleCompleteStage = async () => {
    if (!canComplete) return;

    if (showCaptcha && !captchaCompleted) {
      alert('Сначала пройдите капчу!');
      return;
    }

    try {
      const result: any = await completeStage(captchaCompleted);

      if (result?.reward) {
        // Show completed - navigate to results
        navigate('/show-results', {
          state: {
            showData: participation?.Show,
            stagesCompleted: participation?.Show?.totalStages,
            totalStages: participation?.Show?.totalStages,
            rewards: {
              experience: 1000,
              glams: result.reward,
              items: result.items || [],
            },
          },
        });
      } else {
        // Stage completed - reset captcha state
        setShowCaptcha(false);
        setCaptchaCompleted(false);
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Ошибка при завершении этапа');
    }
  };

  const handleAbandonShow = async () => {
    if (window.confirm('Вы уверены, что хотите покинуть показ?')) {
      try {
        await abandon();
        navigate('/shows');
      } catch (err) {
        alert('Ошибка при покидании показа');
      }
    }
  };

  const handleCaptchaSolved = () => {
    setCaptchaCompleted(true);
    setShowCaptcha(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-100 flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  if (error || !participation) {
    return (
      <div className="min-h-screen bg-neutral-100 flex items-center justify-center">
        <div className="text-xl text-brand-error">{error || 'Участие не найдено'}</div>
      </div>
    );
  }

  return (
    <div className="bg-ui-page-bg min-h-screen w-full">
      <div className="relative bg-neutral-200 w-full mx-auto rounded-b-2xl shadow-medium pb-md pt-0">
        {/* Header with background image */}
        <div className="relative h-[200px]">
          <img
            src={participation.Show?.backgroundImage}
            alt="Header"
            className="w-full h-full object-cover rounded-t-2xl"
          />
          <div className="absolute inset-0 bg-bg-primary bg-opacity-30 rounded-t-2xl"></div>
        </div>

        <div className="flex items-center justify-between px-lg pt-md pb-sm bg-neutral-200 rounded-b-2xl -mt-xl z-10 relative">
          <div>
            <h1 className="text-2xl font-bold text-neutral-900 leading-tight">
              {participation.Show?.brand}
            </h1>
            <p className="text-base font-semibold text-neutral-700 mt-xs">
              {participation.Show?.description}
            </p>
          </div>
          <img src={participation.Show?.brandIcon} alt="logo" className="h-[64px] w-[64px] object-contain" />
        </div>

        {/* Vertical Progress */}
        <div className="mt-md px-lg">
          <div className="flex flex-col gap-[12px]">
            {Array.from({ length: participation.Show?.totalStages || 5 }, (_, i) => {
              const stageNumber = i + 1;
              const isCompleted = participation.completedStages.includes(stageNumber);
              const isCurrent = stageNumber === participation.currentStage;
              const isLocked = stageNumber > participation.currentStage;

              return (
                <div
                  key={i}
                  className={`bg-bg-surface p-md rounded-2xl ${isCurrent ? 'ring-2 ring-brand-info' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-neutral-900">
                        Этап {stageNumber}:{' '}
                        {participation.Show?.ShowStages?.[i]?.title || `Этап ${stageNumber}`}
                      </h3>
                      {isCurrent && (
                        <p className="text-sm text-neutral-700 mt-xs">
                          {isWaiting && `До завершения этапа осталось ${formatTime(timeRemaining)}`}
                          {isCompletionWindow &&
                            `Завершите этап за ${formatTime(completionTimeRemaining)}`}
                          {!isWaiting &&
                            !isCompletionWindow &&
                            `Время этапа: ${formatTime(timeRemaining)}`}
                        </p>
                      )}
                      {!isCurrent && (
                        <p className="text-sm text-neutral-700 mt-xs">
                          {isCompleted
                            ? 'Этап завершен'
                            : 'Доступ будет открыт по завершению предыдущего этапа.'}
                        </p>
                      )}
                    </div>

                    {isCurrent && !isCompleted && (
                      <button
                        disabled={isWaiting}
                        className={`px-lg py-sm rounded-2xl font-bold text-base ${
                          !isWaiting
                            ? 'bg-neutral-700 text-text-inverse'
                            : 'bg-neutral-400 text-text-inverse opacity-70 cursor-not-allowed'
                        }`}
                      >
                        {isWaiting ? 'Ожидание...' : 'Активен'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Stage Details */}
        {participation.currentStage <= (participation.Show?.totalStages || 5) && (
          <div className="mt-md px-lg">
            <div className="bg-bg-surface p-md rounded-2xl">
              <h2 className="text-xl font-bold text-neutral-900 mb-sm text-center">
                {currentStageData?.title || `Этап ${participation.currentStage}`}
              </h2>

              {/* Timer */}
              {(isWaiting || isCompletionWindow) && (
                <div className="flex items-center justify-center mb-md">
                  <span className="text-lg font-bold text-neutral-900">
                    ⏰{' '}
                    {isCompletionWindow
                      ? formatTime(completionTimeRemaining)
                      : formatTime(timeRemaining)}
                  </span>
                </div>
              )}

              {/* Captcha */}
              {showCaptcha && !captchaCompleted && currentStageData?.hasCaptcha && (
                <CaptchaChallenge
                  captchaType={currentStageData.captchaType || ('button_color' as any)}
                  onSolve={handleCaptchaSolved}
                />
              )}

              {/* Action Buttons */}
              <div className="flex gap-[12px] justify-center">
                <button
                  onClick={handleCompleteStage}
                  disabled={!canComplete || (showCaptcha && !captchaCompleted) || isWaiting}
                  className={`px-lg py-[12px] rounded-2xl font-bold text-base ${
                    canComplete && (!showCaptcha || captchaCompleted) && !isWaiting
                      ? 'bg-neutral-700 text-text-inverse'
                      : 'bg-neutral-400 text-text-inverse opacity-70 cursor-not-allowed'
                  }`}
                >
                  {isWaiting ? 'Ожидание...' : 'Завершить этап'}
                </button>

                <button
                  onClick={handleAbandonShow}
                  className="px-lg py-[12px] rounded-2xl font-bold text-base bg-brand-error text-text-inverse"
                >
                  Покинуть
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
