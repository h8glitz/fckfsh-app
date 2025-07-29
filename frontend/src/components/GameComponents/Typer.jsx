import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { finishMiniGame } from '../../services/api';
import GameResultModal from './GameResultModal';

// Game constants
const GAME_DURATION = 30;             // 30 seconds game time
const SPAWN_INTERVAL = 180;           // spawn every 180ms (was 200ms) - 10% faster
const MAX_OBJECTS = 30;               // allow up to 30 on screen
const COIN_SCORE = 1;
const BOMB_PENALTY = 20;              // bomb costs 20 points
const SPAWN_RATES = { coin: 0.85, bomb: 0.10, freeze: 0.05 };
const FREEZE_DURATION = 3000;         // freeze lasts 3000ms (3s)
const POINTS_PER_GLAM = 10;           // 10 очков = 1 глэм

// Pick a random object type based on probabilities
const pickType = () => {
  const r = Math.random();
  if (r < SPAWN_RATES.coin) return 'coin';
  if (r < SPAWN_RATES.coin + SPAWN_RATES.bomb) return 'bomb';
  return 'freeze';
};

// Falling object component with improved click handling
const FallingObject = React.memo(({ obj, onClick, paused }) => {
  const objRef = useRef(null);
  const [isClicked, setIsClicked] = useState(false);

  const handleInteraction = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isClicked) return; // Prevent double clicks
    
    setIsClicked(true);
    onClick(obj.id, obj.type);

    // Легкая вибрация при любом клике (для Telegram Mini App или обычного браузера)
    if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
    } else if (navigator.vibrate) {
      navigator.vibrate(50);
    }
  }, [obj.id, obj.type, onClick, isClicked]);

  // Handle both mouse and touch events
  const handleMouseDown = useCallback((e) => {
    handleInteraction(e);
  }, [handleInteraction]);

  const handleTouchStart = useCallback((e) => {
    handleInteraction(e);
  }, [handleInteraction]);

  return (
    <div 
      className={`absolute animate-drop ${paused ? '[animation-play-state:paused]' : ''} ${isClicked ? 'opacity-50' : ''}`}
      style={{
        left: `${obj.x}%`,
        animationDuration: `${obj.duration}s`,
        animationDelay: `${obj.delay}s`,
        top: '-20vw',
        zIndex: 5,
      }}
      onAnimationEnd={() => !isClicked && onClick(obj.id, 'miss')}
    >
      <div 
        ref={objRef}
        className="w-[18vw] h-[18vw] max-w-[90px] max-h-[90px] cursor-pointer relative touch-manipulation select-none [-webkit-user-select:none] [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent]"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Увеличенная область клика */}
        <div 
          className="absolute inset-0 -m-3 rounded-full bg-transparent min-w-[60px] min-h-[60px]"
        />
        
        <img
          src={`/icons/typer/${obj.type}.svg`}
          alt={obj.type}
          className={`w-full h-full select-none pointer-events-none ${isClicked ? 'brightness-150' : ''} ![image-rendering:crisp-edges]`}
          draggable={false}
        />
      </div>
    </div>
  );
});

const Typer = () => {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [objects, setObjects] = useState([]);
  const [isFrozen, setIsFrozen] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [glamReward, setGlamReward] = useState(0);
  const [isRewardClaimed, setIsRewardClaimed] = useState(false);
  const [showDamageEffect, setShowDamageEffect] = useState(false);
  const [showFreezeEffect, setShowFreezeEffect] = useState(false);
  const nextId = useRef(1);
  const timerRef = useRef(null);
  const spawnRef = useRef(null);
  const freezeTimeoutRef = useRef(null);

  // Timer countdown - останавливается во время заморозки
  useEffect(() => {
    const countdown = () => {
      if (isFrozen) return; // НЕ считаем время во время заморозки
      
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          clearInterval(spawnRef.current);
          setIsGameOver(true);
          return 0;
        }
        return t - 1;
      });
    };

    timerRef.current = setInterval(countdown, 1000);
    return () => clearInterval(timerRef.current);
  }, [isFrozen]); // перезапускаем таймер когда меняется isFrozen

  // Spawning loop - останавливается во время заморозки
  useEffect(() => {
    const spawnObjects = () => {
      if (isFrozen) return; // НЕ спавним во время заморозки
      
      setObjects(objs => {
        if (objs.length >= MAX_OBJECTS) return objs;
        const id = nextId.current++;
        const type = pickType();
        const x = Math.random() * 85;                // немного уменьшил чтобы объекты не выходили за экран
        const duration = 2.25 + Math.random() * 0.9; // 10% быстрее (было 2.5 + 1)
        const delay = 0;
        return [...objs, { id, type, x, duration, delay }];
      });
    };

    spawnRef.current = setInterval(spawnObjects, SPAWN_INTERVAL);
    return () => clearInterval(spawnRef.current);
  }, [isFrozen]); // перезапускаем интервал когда меняется isFrozen

  // Handle collects, bombs, freezes
  const handleObjectEvent = useCallback((id, action) => {
    setObjects(objs => objs.filter(o => o.id !== id));
    switch (action) {
      case 'coin':
        setScore(s => s + COIN_SCORE);
        break;
      case 'bomb':
        setScore(s => Math.max(0, s - BOMB_PENALTY));
        // Сильная вибрация при нажатии на бомбу (для Telegram Mini App или обычного браузера)
        if (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.HapticFeedback) {
          window.Telegram.WebApp.HapticFeedback.notificationOccurred('error');
          // Интенсивная вибрация для Telegram
          window.Telegram.WebApp.HapticFeedback.impactOccurred('heavy');
        } else if (navigator.vibrate) {
          // Улучшенная вибрация для браузера
          navigator.vibrate([300, 100, 200, 100, 300]);
        }
        setShowDamageEffect(true); // Показываем эффект урона
        break;
      case 'freeze':
        if (!isFrozen) {
          setIsFrozen(true);
          setShowFreezeEffect(true);
          clearTimeout(freezeTimeoutRef.current);
          freezeTimeoutRef.current = setTimeout(() => {
            setIsFrozen(false);
            setShowFreezeEffect(false);
          }, FREEZE_DURATION);
        }
        break;
      default:
        break; // miss
    }
  }, [isFrozen]);

  // Эффект для сброса состояния showDamageEffect
  useEffect(() => {
    let timeoutId;
    if (showDamageEffect) {
      timeoutId = setTimeout(() => {
        setShowDamageEffect(false);
      }, 1000); // Эффект длится 1 секунду
    }
    return () => clearTimeout(timeoutId);
  }, [showDamageEffect]);

  // Finish game and get reward
  useEffect(() => {
    const handleGameEnd = async () => {
      if (isGameOver && !isRewardClaimed) {
        try {
          // ID для Typer (кликер) = 1, как указано в Games.jsx
          const gameId = 1;
          // Расчет награды: 2 очка = 1 глэм
          const earnedGlams = Math.floor(score / POINTS_PER_GLAM) * 2; // Умножаем на 2 для соответствия серверному расчету
          console.log(`Завершаем игру Typer: gameId=${gameId}, score=${score}, ожидаемые глэмы=${earnedGlams}`);
          
          const response = await finishMiniGame(gameId, score);
          console.log('Награда получена:', response.data);
          
          // Всегда используем клиентский расчет (score / 10)
          console.log(`Начисляем глэмы по клиентскому расчету: ${earnedGlams}`);
          setGlamReward(earnedGlams);
          
          // Логируем ответ сервера, но не используем его
          console.log('Ответ сервера (игнорируется):', response.data);
          
          setIsRewardClaimed(true);
        } catch (error) {
          console.error('Ошибка при получении награды:', error);
          // Даже если произошла ошибка, все равно показываем расчетное количество глэмов
          const earnedGlams = Math.floor(score / POINTS_PER_GLAM) * 2; // Умножаем на 2 для соответствия серверному расчету
          setGlamReward(earnedGlams);
          setIsRewardClaimed(true);
        }
      }
    };
    
    handleGameEnd();
  }, [isGameOver, isRewardClaimed, score]);

  return (
    <div 
      className={`relative w-full h-screen overflow-hidden bg-[#ededed] touch-manipulation select-none [-webkit-user-select:none] [-webkit-touch-callout:none] [-webkit-tap-highlight-color:transparent] ${isFrozen ? '[&>*]:[animation-play-state:paused!important]' : ''}`}
    >

      {(showDamageEffect || showFreezeEffect) && (
        <div className={`absolute inset-0 z-50 pointer-events-none overflow-hidden ${
          showDamageEffect ? 'animate-screen-shake' : ''
        }`}>
          {/* Оверлей */}
          <div className={`absolute inset-0 animate-fade-in-out ${
            showDamageEffect ? 'bg-red-500/20 backdrop-blur-sm' : 'bg-blue-500/20'
          }`}></div>
          
          {/* Центральный прямоугольник */}
          <div className={`absolute inset-0 ${
            showDamageEffect ? 'bg-gray-400/30 backdrop-blur-md' : 'bg-blue-400/30'
          }`}></div>
        </div>
      )}

      <div className="absolute top-4 left-4 flex gap-8 text-xl font-bold z-10 pointer-events-none pt-24">
        <span className="bg-white/80 px-3 py-1 rounded">Time: {timeLeft}</span>
        <span className="bg-white/80 px-3 py-1 rounded">Score: {score}</span>
        {isFrozen && <span className="bg-blue-500 text-white px-3 py-1 rounded">FROZEN!</span>}
      </div>

      {objects.map(obj => (
        <FallingObject key={obj.id} obj={obj} paused={isFrozen} onClick={handleObjectEvent} />
      ))}

      {/* Используем компонент GameResultModal */}
      <GameResultModal
        isOpen={isGameOver}
        score={score}
        glamReward={glamReward}
        title="Игра завершена"
      />
    </div>
  );
};

export default Typer;