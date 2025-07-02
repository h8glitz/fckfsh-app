import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { showService } from '../../services/showService';

const ShowStage = () => {
  const { participationId } = useParams();
  const navigate = useNavigate();
  const [participation, setParticipation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isCompletionWindow, setIsCompletionWindow] = useState(false);
  const [completionTimeRemaining, setCompletionTimeRemaining] = useState(0);
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaCompleted, setCaptchaCompleted] = useState(false);
  const [buttonColor, setButtonColor] = useState('red');
  const [canComplete, setCanComplete] = useState(false);
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaCode, setCaptchaCode] = useState('');
  const [mathQuestion, setMathQuestion] = useState('');
  const [mathAnswer, setMathAnswer] = useState('');
  const [memoryNumber, setMemoryNumber] = useState('');
  const [captchaType, setCaptchaType] = useState('button');

  useEffect(() => {
    loadParticipation();
  }, [participationId]);

  useEffect(() => {
    if (participation && participation.stageStartTime) {
      const interval = setInterval(() => {
        updateTimer();
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [participation, isWaiting, isCompletionWindow]);

  const loadParticipation = async () => {
    try {
      setLoading(true);
      const data = await showService.getParticipation(participationId);
      
      if (data.timeExpired) {
        alert('Время участия истекло');
        navigate('/shows');
        return;
      }

      setParticipation(data);
      setShowCaptcha(data.needsCaptcha);
      
      // Проверяем, находимся ли мы в периоде ожидания
      if (data.stageStartTime) {
        const stageStart = new Date(data.stageStartTime);
        const now = new Date();
        
        if (now < stageStart) {
          setIsWaiting(true);
        }
      }
    } catch (err) {
      setError('Ошибка при загрузке участия');
      console.error('Ошибка загрузки участия:', err);
    } finally {
      setLoading(false);
    }
  };

  const updateTimer = () => {
    if (!participation || !participation.stageStartTime) return;

    const stageStart = new Date(participation.stageStartTime);
    const now = new Date();
    
    if (isWaiting) {
      // Период ожидания
      if (now >= stageStart) {
        setIsWaiting(false);
        setIsCompletionWindow(true);
        setCompletionTimeRemaining(180); // 3 минуты на завершение
        setCanComplete(true);
      } else {
        const waitTime = Math.ceil((stageStart - now) / 1000);
        setTimeRemaining(waitTime);
      }
    } else if (isCompletionWindow) {
      // Окно завершения (3 минуты после ожидания)
      if (completionTimeRemaining <= 0) {
        alert('Время на завершение этапа истекло! Показ провален.');
        navigate('/shows');
      } else {
        setCompletionTimeRemaining(prev => prev - 1);
      }
    } else {
      // Активный этап
      const stageEnd = new Date(stageStart);
      stageEnd.setMinutes(stageEnd.getMinutes() + participation.Show.stageTimeMinutes);
      
      if (now >= stageEnd) {
        // Время этапа истекло
        alert('Время этапа истекло');
        navigate('/shows');
      } else {
        const remaining = Math.ceil((stageEnd - now) / 1000);
        setTimeRemaining(remaining);
        setCanComplete(true);
      }
    }
  };

  const generateCaptcha = () => {
    const captchaTypes = ['button', 'text', 'math', 'memory'];
    const type = captchaTypes[Math.floor(Math.random() * captchaTypes.length)];
    setCaptchaType(type);
    
    switch (type) {
      case 'button':
        setButtonColor('red');
        setTimeout(() => {
          setButtonColor('green');
        }, Math.random() * 3000 + 2000);
        break;
      case 'text':
        const code = Math.random().toString(36).substring(2, 8).toUpperCase();
        setCaptchaCode(code);
        break;
      case 'math':
        const a = Math.floor(Math.random() * 20) + 1;
        const b = Math.floor(Math.random() * 20) + 1;
        setMathQuestion(`${a} + ${b} = ?`);
        setMathAnswer((a + b).toString());
        break;
      case 'memory':
        const number = Math.floor(Math.random() * 9000) + 1000;
        setMemoryNumber(number.toString());
        setTimeout(() => setMemoryNumber(''), 3000); // Показываем 3 секунды
        break;
    }
  };

  const handleCaptcha = () => {
    if (showCaptcha && !captchaCompleted) {
      generateCaptcha();
    }
  };

  const handleCaptchaClick = () => {
    if (buttonColor === 'green') {
      setCaptchaCompleted(true);
      setShowCaptcha(false);
    } else {
      alert('Подождите, пока кнопка станет зеленой!');
    }
  };

  const handleCaptchaSubmit = () => {
    let isCorrect = false;
    
    if (captchaCode && captchaInput.toUpperCase() === captchaCode) {
      isCorrect = true;
    } else if (mathAnswer && captchaInput === mathAnswer) {
      isCorrect = true;
    } else if (memoryNumber && captchaInput === memoryNumber) {
      isCorrect = true;
    }
    
    if (isCorrect) {
      setCaptchaCompleted(true);
      setShowCaptcha(false);
      setCaptchaInput('');
    } else {
      alert('Неверный ответ! Попробуйте еще раз.');
      setCaptchaInput('');
    }
  };

  const handleCompleteStage = async () => {
    if (!canComplete) return;
    
    if (showCaptcha && !captchaCompleted) {
      alert('Сначала пройдите капчу!');
      return;
    }

    try {
      const result = await showService.completeStage(participationId, captchaCompleted);
      
      if (result.reward) {
        // Перенаправляем на страницу результатов
        navigate('/show-results', {
          state: {
            showData: participation.Show,
            stagesCompleted: participation.Show.totalStages,
            totalStages: participation.Show.totalStages,
            rewards: {
              experience: 1000,
              glams: result.reward,
              items: result.items || []
            }
          }
        });
      } else {
        alert(`Этап завершен! Переход к этапу ${result.nextStage}`);
        // Перезагружаем данные участия
        await loadParticipation();
        setShowCaptcha(false);
        setCaptchaCompleted(false);
        setCanComplete(false);
        setIsCompletionWindow(false);
        setCompletionTimeRemaining(0);
        setCaptchaInput('');
        setCaptchaCode('');
        setMathQuestion('');
        setMathAnswer('');
        setMemoryNumber('');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Ошибка при завершении этапа');
    }
  };

  const handleAbandonShow = async () => {
    if (confirm('Вы уверены, что хотите покинуть показ?')) {
      try {
        await showService.abandonShow(participationId);
        navigate('/shows');
      } catch (err) {
        alert('Ошибка при покидании показа');
      }
    }
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (showCaptcha && !captchaCompleted) {
      handleCaptcha();
    }
  }, [showCaptcha]);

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

  const currentStageInfo = participation.currentStageInfo || 
    participation.Show.ShowStages?.find(stage => stage.stageNumber === participation.currentStage);

  return (
    <div className="bg-[#f5f5f5] min-h-screen w-full">
      <div className="relative bg-[#e2e2e2] w-full mx-auto rounded-b-3xl shadow-md pb-5 pt-0">
        {/* Header with background image and brand info */}
        <div className="relative" style={{height: '200px'}}>
          <img
            src={participation.Show.backgroundImage}
            alt="Header"
            className="w-full h-full object-cover rounded-t-3xl"
          />
          <div className="absolute inset-0 bg-black bg-opacity-30 rounded-t-3xl"></div>
        </div>
        
        <div className="flex items-center justify-between px-6 pt-4 pb-2 bg-[#e2e2e2] rounded-b-3xl -mt-8 z-10 relative">
          <div>
            <h1 className="text-2xl font-bold text-black leading-tight">{participation.Show.brand}</h1>
            <p className="text-base font-semibold text-[#494949] mt-1">{participation.Show.description}</p>
          </div>
          <img src={participation.Show.brandIcon} alt="logo" className="h-12 w-12" />
        </div>

        {/* Vertical Progress */}
        <div className="mt-4 px-6">
          <div className="flex flex-col space-y-3">
            {Array.from({ length: participation.Show.totalStages }, (_, i) => {
              const stageNumber = i + 1;
              const isCompleted = stageNumber < participation.currentStage;
              const isCurrent = stageNumber === participation.currentStage;
              const isLocked = stageNumber > participation.currentStage;
              
              return (
                <div key={i} className={`bg-white p-4 rounded-3xl ${isCurrent ? 'ring-2 ring-blue-500' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-[#222]">
                        Этап {stageNumber}: {participation.Show.ShowStages?.[i]?.title || `Этап ${stageNumber}`}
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
                    
                    {isCurrent && (
                      <button
                        onClick={() => {/* Логика для игры */}}
                        disabled={isWaiting}
                        className={`px-6 py-2 rounded-2xl font-bold text-base ${
                          !isWaiting ? 'bg-[#424242] text-white' : 'bg-[#bdbdbd] text-white opacity-70 cursor-not-allowed'
                        }`}
                      >
                        {isWaiting ? 'Ожидание...' : 'Играть'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Current Stage Details */}
        {participation.currentStage <= participation.Show.totalStages && (
          <div className="mt-4 px-6">
            <div className="bg-white p-4 rounded-3xl">
              <h2 className="text-xl font-bold text-[#222] mb-2 text-center">
                {currentStageInfo?.title || `Этап ${participation.currentStage}`}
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
              {showCaptcha && !captchaCompleted && (
                <div className="bg-[#f0f0f0] p-4 rounded-2xl mb-4 text-center">
                  {captchaType === 'button' && (
                    <>
                      <p className="text-lg font-semibold mb-3">Нажмите на кнопку, когда она станет зеленой!</p>
                      <button
                        onClick={handleCaptchaClick}
                        className={`w-32 h-32 rounded-full text-white font-bold text-xl transition-colors duration-300 ${
                          buttonColor === 'green' ? 'bg-green-500' : 'bg-red-500'
                        }`}
                      >
                        {buttonColor === 'green' ? 'НАЖМИ!' : 'ЖДИ...'}
                      </button>
                    </>
                  )}
                  
                  {captchaType === 'text' && captchaCode && (
                    <>
                      <p className="text-lg font-semibold mb-3">Введите только заглавные буквы:</p>
                      <div className="text-2xl font-bold mb-3 tracking-wider">{captchaCode}</div>
                      <input
                        type="text"
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        placeholder="Введите текст"
                        className="w-full p-3 rounded-xl border text-center text-lg"
                      />
                      <button
                        onClick={handleCaptchaSubmit}
                        className="mt-3 px-6 py-2 bg-[#424242] text-white rounded-2xl font-bold"
                      >
                        Отправить
                      </button>
                    </>
                  )}
                  
                  {captchaType === 'math' && mathQuestion && (
                    <>
                      <p className="text-lg font-semibold mb-3">Введите правильный ответ:</p>
                      <div className="text-2xl font-bold mb-3">{mathQuestion}</div>
                      <input
                        type="number"
                        value={captchaInput}
                        onChange={(e) => setCaptchaInput(e.target.value)}
                        placeholder="Введите ответ"
                        className="w-full p-3 rounded-xl border text-center text-lg"
                      />
                      <button
                        onClick={handleCaptchaSubmit}
                        className="mt-3 px-6 py-2 bg-[#424242] text-white rounded-2xl font-bold"
                      >
                        Отправить
                      </button>
                    </>
                  )}
                  
                  {captchaType === 'memory' && (
                    <>
                      <p className="text-lg font-semibold mb-3">Запомни следующее число:</p>
                      {memoryNumber ? (
                        <div className="text-4xl font-bold mb-3">{memoryNumber}</div>
                      ) : (
                        <>
                          <input
                            type="number"
                            value={captchaInput}
                            onChange={(e) => setCaptchaInput(e.target.value)}
                            placeholder="Введите число"
                            className="w-full p-3 rounded-xl border text-center text-lg"
                          />
                          <button
                            onClick={handleCaptchaSubmit}
                            className="mt-3 px-6 py-2 bg-[#424242] text-white rounded-2xl font-bold"
                          >
                            Отправить
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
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

export default ShowStage;