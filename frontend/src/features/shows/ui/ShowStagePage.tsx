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
      <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  if (error || !participation) {
    return (
      <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center">
        <div className="text-xl text-red-500">{error || 'Участие не найдено'}</div>
      </div>
    );
  }

  return (
    <div className="bg-[#f5f5f5] min-h-screen w-full">
      <div className="relative bg-[#e2e2e2] w-full mx-auto rounded-b-3xl shadow-md pb-5 pt-0">
        {/* Header with background image */}
        <div className="relative" style={{ height: '200px' }}>
          <img
            src={participation.Show?.backgroundImage}
            alt="Header"
            className="w-full h-full object-cover rounded-t-3xl"
          />
          <div className="absolute inset-0 bg-black bg-opacity-30 rounded-t-3xl"></div>
        </div>
        
        <div className="flex items-center justify-between px-6 pt-4 pb-2 bg-[#e2e2e2] rounded-b-3xl -mt-8 z-10 relative">
          <div>
            <h1 className="text-2xl font-bold text-black leading-tight">
              {participation.Show?.brand}
            </h1>
            <p className="text-base font-semibold text-[#494949] mt-1">
              {participation.Show?.description}
            </p>
          </div>
          <img 
            src={participation.Show?.brandIcon} 
            alt="logo" 
            className="h-12 w-12" 
          />
        </div>

        {/* Vertical Progress */}
        <div className="mt-4 px-6">
          <div className="flex flex-col space-y-3">
            {Array.from({ length: participation.Show?.totalStages || 5 }, (_, i) => {
              const stageNumber = i + 1;
              const isCompleted = participation.completedStages.includes(stageNumber);
              const isCurrent = stageNumber === participation.currentStage;
              const isLocked = stageNumber > participation.currentStage;
              
              return (
                <div 
                  key={i} 
                  className={`bg-white p-4 rounded-3xl ${isCurrent ? 'ring-2 ring-blue-500' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#222]">
                        Этап {stageNumber}: {participation.Show?.ShowStages?.[i]?.title || `Этап ${stageNumber}`}
                      </h3>
                      {isCurrent && (
                        <p className="text-sm text-[#494949] mt-1">
                          {isWaiting && `До завершения этапа осталось ${formatTime(timeRemaining)}`}
                          {isCompletionWindow && `Завершите этап за ${formatTime(completionTimeRemaining)}`}
                          {!isWaiting && !isCompletionWindow && `Время этапа: ${formatTime(timeRemaining)}`}
                        </p>
                      )}
                      {!isCurrent && (
                        <p className="text-sm text-[#494949] mt-1">
                          {isCompleted ? 'Этап завершен' : 'Доступ будет открыт по завершению предыдущего этапа.'}
                        </p>
                      )}
                    </div>
                    
                    {isCurrent && !isCompleted && (
                      <button
                        disabled={isWaiting}
                        className={`px-6 py-2 rounded-2xl font-bold text-base ${
                          !isWaiting ? 'bg-[#424242] text-white' : 'bg-[#bdbdbd] text-white opacity-70 cursor-not-allowed'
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
          <div className="mt-4 px-6">
            <div className="bg-white p-4 rounded-3xl">
              <h2 className="text-xl font-bold text-[#222] mb-2 text-center">
                {currentStageData?.title || `Этап ${participation.currentStage}`}
              </h2>

              {/* Timer */}
              {(isWaiting || isCompletionWindow) && (
                <div className="flex items-center justify-center mb-4">
                  <span className="text-lg font-bold text-[#222]">
                    ⏰ {isCompletionWindow ? formatTime(completionTimeRemaining) : formatTime(timeRemaining)}
                  </span>
                </div>
              )}

              {/* Captcha */}
              {showCaptcha && !captchaCompleted && currentStageData?.hasCaptcha && (
                <CaptchaChallenge
                  captchaType={currentStageData.captchaType || 'button_color' as any}
                  onSolve={handleCaptchaSolved}
                />
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 justify-center">
                <button
                  onClick={handleCompleteStage}
                  disabled={!canComplete || (showCaptcha && !captchaCompleted) || isWaiting}
                  className={`px-6 py-3 rounded-2xl font-bold text-base ${
                    canComplete && (!showCaptcha || captchaCompleted) && !isWaiting
                      ? 'bg-[#424242] text-white'
                      : 'bg-[#bdbdbd] text-white opacity-70 cursor-not-allowed'
                  }`}
                >
                  {isWaiting ? 'Ожидание...' : 'Завершить этап'}
                </button>
                
                <button
                  onClick={handleAbandonShow}
                  className="px-6 py-3 rounded-2xl font-bold text-base bg-red-500 text-white"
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

