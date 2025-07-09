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
const POINTS_PER_GLAM = 2;            // 2 очка = 1 глэм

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
      className={`absolute ${paused ? 'animate-paused' : 'animate-falling'} ${isClicked ? 'opacity-50' : ''}`}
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
        className="w-[18vw] h-[18vw] max-w-[90px] max-h-[90px] cursor-pointer relative"
        style={{
          touchAction: 'manipulation',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Увеличенная область клика */}
        <div 
          className="absolute inset-0 -m-3 rounded-full"
          style={{ 
            background: 'transparent',
            minWidth: '60px',
            minHeight: '60px',
          }}
        />
        
        <img
          src={`/icons/typer/${obj.type}.svg`}
          alt={obj.type}
          className="w-full h-full select-none pointer-events-none"
          draggable={false}
          style={{
            imageRendering: 'crisp-edges',
            filter: isClicked ? 'brightness(1.5)' : 'none',
          }}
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
  const [isExited, setIsExited] = useState(false);
  const nextId = useRef(1);
  const timerRef = useRef(null);
  const spawnRef = useRef(null);
  const freezeTimeoutRef = useRef(null);

  // Настройка обработчика для кнопки "назад" Telegram WebApp
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg && tg.BackButton) {
      // Сохраняем оригинальный обработчик
      const originalBackHandler = tg.BackButton.onClick;
      
      // Устанавливаем свой обработчик
      tg.BackButton.onClick(() => {
        if (!isGameOver && !isExited) {
          // Остановка таймеров и спавна при выходе
          clearInterval(timerRef.current);
          clearInterval(spawnRef.current);
          clearTimeout(freezeTimeoutRef.current);
          setIsExited(true);
        } else {
          navigate(-1);
        }
      });
      
      // Восстанавливаем оригинальный обработчик при размонтировании компонента
      return () => {
        if (tg && tg.BackButton) {
          tg.BackButton.onClick(originalBackHandler || (() => window.history.back()));
        }
      };
    }
  }, [isGameOver, isExited, navigate]);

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
        break;
      case 'freeze':
        if (!isFrozen) {
          setIsFrozen(true);
          clearTimeout(freezeTimeoutRef.current);
          freezeTimeoutRef.current = setTimeout(() => setIsFrozen(false), FREEZE_DURATION);
        }
        break;
      default:
        break; // miss
    }
  }, [isFrozen]);

  // Finish game and get reward
  useEffect(() => {
    const handleGameEnd = async () => {
      if ((isGameOver || isExited) && !isRewardClaimed) {
        try {
          // ID для Typer (кликер) = 1, как указано в Games.jsx
          const gameId = 1;
          // Расчет награды: 2 очка = 1 глэм
          // При выходе из игры начисляем меньше глэмов
          const earnedGlams = isExited 
            ? Math.max(5, Math.floor(score / (POINTS_PER_GLAM * 2))) 
            : Math.floor(score / POINTS_PER_GLAM);
          // Расчет процента выполнения для API (100 очков = 100%)
          const normalizedScore = Math.min(100, score);
          
          console.log(`${isExited ? 'Выход из' : 'Завершаем'} игру Typer: gameId=${gameId}, score=${normalizedScore}, ожидаемые глэмы=${earnedGlams}`);
          
          const response = await finishMiniGame(gameId, normalizedScore);
          console.log('Награда получена:', response.data);
          
          // Устанавливаем значение глэмов после получения ответа от сервера
          // Используем earnedCoins из ответа сервера, если доступно, иначе используем наш расчет
          if (response.data && typeof response.data.earnedCoins === 'number') {
            setGlamReward(response.data.earnedCoins);
          } else {
            setGlamReward(earnedGlams);
          }
          
          setIsRewardClaimed(true);
        } catch (error) {
          console.error('Ошибка при получении награды:', error);
          // Даже если произошла ошибка, все равно показываем расчетное количество глэмов
          const earnedGlams = isExited 
            ? Math.max(5, Math.floor(score / (POINTS_PER_GLAM * 2))) 
            : Math.floor(score / POINTS_PER_GLAM);
          setGlamReward(earnedGlams);
          setIsRewardClaimed(true);
        }
      }
    };
    
    handleGameEnd();
  }, [isGameOver, isExited, isRewardClaimed, score]);

  // Обработчик выхода из игры
  const handleExit = () => {
    if (!isGameOver && !isExited) {
      // Остановка таймеров и спавна при выходе
      clearInterval(timerRef.current);
      clearInterval(spawnRef.current);
      clearTimeout(freezeTimeoutRef.current);
      setIsExited(true);
    } else {
      navigate(-1);
    }
  };

  return (
    <div 
      className={`relative w-full h-screen overflow-hidden bg-[#ededed] ${isFrozen ? 'frozen' : ''}`}
      style={{
        touchAction: 'manipulation',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      <style jsx>{`
        @keyframes drop { 
          to { transform: translateY(calc(100vh + 25vw)); } 
        }
        .animate-falling { 
          animation-name: drop; 
          animation-timing-function: linear; 
          animation-fill-mode: forwards; 
        }
        .animate-paused { 
          animation-name: drop; 
          animation-timing-function: linear; 
          animation-fill-mode: forwards; 
          animation-play-state: paused; 
        }
        
        /* Улучшенные стили для мобильных */
        @media (max-width: 768px) {
          .falling-object { 
            width: 22vw; 
            height: 22vw; 
            max-width: 100px;
            max-height: 100px;
          }
        }
        
        /* Отключаем выделение на всех элементах */
        * {
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          -khtml-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
          -webkit-tap-highlight-color: transparent;
        }
        
        /* Улучшенная анимация заморозки */
        .frozen * {
          animation-play-state: paused !important;
        }
      `}</style>

      <div className="absolute top-4 left-4 flex gap-8 text-xl font-bold z-10 pointer-events-none">
        <span className="bg-white/80 px-3 py-1 rounded">Time: {timeLeft}</span>
        <span className="bg-white/80 px-3 py-1 rounded">Score: {score}</span>
        {isFrozen && <span className="bg-blue-500 text-white px-3 py-1 rounded">FROZEN!</span>}
      </div>

      {objects.map(obj => (
        <FallingObject key={obj.id} obj={obj} paused={isFrozen} onClick={handleObjectEvent} />
      ))}

      {/* Используем компонент GameResultModal */}
      <GameResultModal 
        isOpen={isGameOver || isExited}
        score={score}
        glamReward={glamReward}
        title={isExited ? "Вы вышли из игры" : "Игра завершена"}
      />
    </div>
  );
};

export default Typer;