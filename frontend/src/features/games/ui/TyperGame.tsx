import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { finishMiniGame } from '@/services/api';
import { triggerHapticFeedback } from '../lib/gameUtils';
import { GameResultModal } from './GameResultModal';
import { GameId, TyperObject } from '../model/gameTypes';

const GAME_DURATION = 30;
const SPAWN_INTERVAL = 200; // Оптимальный баланс между скоростью и предотвращением наложений
const MAX_OBJECTS = 30; // Вернули исходное значение для большей динамики
const COIN_SCORE = 1;
const BOMB_PENALTY = 20;
const SPAWN_RATES = { coin: 0.85, bomb: 0.1, freeze: 0.05 } as const;
const FREEZE_DURATION = 3000;
const POINTS_PER_GLAM = 10;

type SpawnType = keyof typeof SPAWN_RATES | 'miss';

const pickType = (): keyof typeof SPAWN_RATES => {
  const value = Math.random();
  if (value < SPAWN_RATES.coin) {
    return 'coin';
  }
  if (value < SPAWN_RATES.coin + SPAWN_RATES.bomb) {
    return 'bomb';
  }
  return 'freeze';
};

interface FallingObjectProps {
  obj: TyperObject;
  paused: boolean;
  onClick: (id: number, action: SpawnType) => void;
}

const FallingObject: React.FC<FallingObjectProps> = React.memo(({ obj, paused, onClick }) => {
  const { id, type, x, duration, delay } = obj;
  const [clicked, setClicked] = useState(false);

  const handleInteraction = useCallback<
    React.MouseEventHandler<HTMLDivElement> & React.TouchEventHandler<HTMLDivElement>
  >(
    (event) => {
      event.preventDefault();
      event.stopPropagation();

      if (clicked) {
        return;
      }

      setClicked(true);
      triggerHapticFeedback('light');
      onClick(id, type);
    },
    [clicked, id, onClick, type]
  );

  return (
    <div
      className={`absolute animate-drop ${paused ? '[animation-play-state:paused]' : ''} ${clicked ? 'opacity-50' : ''}`}
      style={{
        left: `${x}%`,
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
        top: '-20vw',
        zIndex: 1000 - id, // Новые объекты отображаются поверх старых
      }}
      onAnimationEnd={() => !clicked && onClick(id, 'miss')}
    >
      <div
        className="relative h-[18vw] w-[18vw] max-h-[90px] max-w-[90px] cursor-pointer touch-manipulation select-none drop-shadow-lg"
        onMouseDown={handleInteraction}
        onTouchStart={handleInteraction}
        onContextMenu={(event) => event.preventDefault()}
      >
        <div className="absolute inset-0 -m-3 rounded-full bg-transparent" />
        <img
          src={`/icons/typer/${type}.svg`}
          alt={type}
          className={`h-full w-full select-none pointer-events-none ${clicked ? 'brightness-150' : ''}`}
          draggable={false}
        />
      </div>
    </div>
  );
});
FallingObject.displayName = 'FallingObject';

export const TyperGame: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('games');

  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [objects, setObjects] = useState<TyperObject[]>([]);
  const [isFrozen, setIsFrozen] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [glamReward, setGlamReward] = useState(0);
  const [isRewardClaimed, setIsRewardClaimed] = useState(false);
  const [showDamageEffect, setShowDamageEffect] = useState(false);
  const [showFreezeEffect, setShowFreezeEffect] = useState(false);

  const nextIdRef = useRef(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spawnRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const freezeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const tick = () => {
      if (isFrozen) {
        return;
      }

      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          if (spawnRef.current) {
            clearInterval(spawnRef.current);
          }
          setIsGameOver(true);
          return 0;
        }
        return prev - 1;
      });
    };

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    timerRef.current = setInterval(tick, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isFrozen]);

  useEffect(() => {
    const spawn = () => {
      if (isFrozen) {
        return;
      }

      setObjects((prev) => {
        if (prev.length >= MAX_OBJECTS) {
          return prev;
        }

        const id = nextIdRef.current++;
        const type = pickType();
        const duration = 2.0 + Math.random() * 0.8; // Немного ускорили падение
        
        // Размер объекта в процентах (18vw = примерно 18% от ширины)
        const objectSize = 18;
        const minDistance = objectSize * 0.9; // Объекты могут быть близко, но не накладываться
        
        // Пытаемся найти свободное место для нового объекта
        let x: number;
        let attempts = 0;
        const maxAttempts = 10; // Меньше попыток = больше объектов появится
        
        do {
          x = Math.random() * (85 - objectSize) + objectSize / 2;
          attempts++;
          
          // Проверяем коллизии с существующими объектами
          const hasCollision = prev.some(obj => {
            // Проверяем только недавно созданные объекты (в верхней части экрана)
            return Math.abs(obj.x - x) < minDistance;
          });
          
          if (!hasCollision) break;
        } while (attempts < maxAttempts);
        
        // Если не нашли идеальное место, всё равно спавним с небольшим случайным смещением
        // чтобы минимизировать полное наложение
        if (attempts >= maxAttempts) {
          x = x + (Math.random() - 0.5) * 5; // Небольшое случайное смещение
        }

        return [
          ...prev,
          {
            id,
            type,
            x,
            duration,
            delay: 0,
          },
        ];
      });
    };

    if (spawnRef.current) {
      clearInterval(spawnRef.current);
    }
    spawnRef.current = setInterval(spawn, SPAWN_INTERVAL);

    return () => {
      if (spawnRef.current) {
        clearInterval(spawnRef.current);
      }
    };
  }, [isFrozen]);

  useEffect(
    () => () => {
      if (freezeTimeoutRef.current) {
        clearTimeout(freezeTimeoutRef.current);
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (spawnRef.current) {
        clearInterval(spawnRef.current);
      }
    },
    []
  );

  const handleObjectEvent = useCallback(
    (id: number, action: SpawnType) => {
      setObjects((prev) => prev.filter((object) => object.id !== id));

      switch (action) {
        case 'coin':
          setScore((prev) => prev + COIN_SCORE);
          triggerHapticFeedback('light');
          break;
        case 'bomb':
          setScore((prev) => Math.max(0, prev - BOMB_PENALTY));
          triggerHapticFeedback('error');
          setShowDamageEffect(true);
          break;
        case 'freeze':
          if (!isFrozen) {
            triggerHapticFeedback('medium');
            setIsFrozen(true);
            setShowFreezeEffect(true);
            if (freezeTimeoutRef.current) {
              clearTimeout(freezeTimeoutRef.current);
            }
            freezeTimeoutRef.current = setTimeout(() => {
              setIsFrozen(false);
              setShowFreezeEffect(false);
            }, FREEZE_DURATION);
          }
          break;
        default:
          break;
      }
    },
    [isFrozen]
  );

  useEffect(() => {
    if (!showDamageEffect) {
      return;
    }

    const timeoutId = setTimeout(() => setShowDamageEffect(false), 1000);
    return () => clearTimeout(timeoutId);
  }, [showDamageEffect]);

  useEffect(() => {
    const claimReward = async () => {
      if (!isGameOver || isRewardClaimed) {
        return;
      }

      try {
        const response = await finishMiniGame(GameId.TYPER, score);
        const earnedCoins = response?.data?.earnedCoins ?? Math.floor(score / POINTS_PER_GLAM);
        setGlamReward(earnedCoins);
      } catch (error) {
        console.error('Не удалось завершить мини-игру Typer', error);
        const fallbackReward = Math.floor((score / 100) * 30);
        setGlamReward(fallbackReward);
      } finally {
        setIsRewardClaimed(true);
      }
    };

    claimReward();
  }, [isGameOver, isRewardClaimed, score]);

  return (
    <div
      className={`relative h-screen w-full select-none overflow-hidden bg-neutral-light touch-manipulation ${isFrozen ? '[&>*]:[animation-play-state:paused!important]' : ''}`}
    >
      {(showDamageEffect || showFreezeEffect) && (
        <div
          className={`pointer-events-none absolute inset-0 overflow-hidden ${showDamageEffect ? 'animate-screen-shake' : ''}`}
        >
          <div
            className={`absolute inset-0 animate-fade-in-out ${showDamageEffect ? 'bg-semantic-error/20 backdrop-blur-sm' : 'bg-action-hover0/20'}`}
          />
          <div
            className={`absolute inset-0 ${showDamageEffect ? 'bg-bg-muted/30 backdrop-blur-md' : 'bg-highlight-blue/30'}`}
          />
        </div>
      )}

      <div className="pointer-events-none absolute left-0 right-0 top-4 z-10 flex items-center justify-between px-4 pt-24 text-xl font-semibold">
        <div className="flex flex-col items-start text-text-primary">
          <span>
            {t('time') || 'Время'}: {timeLeft}
          </span>
        </div>
        <div className="flex flex-col items-end text-text-primary">
          <span>
            {t('score') || 'Счёт'}: {score}
          </span>
        </div>
        {isFrozen && (
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded bg-action-hover0 px-3 py-1 text-text-inverse">
            {t('frozen') || 'Заморожено'}
          </span>
        )}
      </div>

      {objects.map((object) => (
        <FallingObject key={object.id} obj={object} paused={isFrozen} onClick={handleObjectEvent} />
      ))}

      <GameResultModal
        isOpen={isGameOver}
        score={score}
        glamReward={glamReward}
        title={t('game_over')}
        onClose={() => navigate('/games')}
      />
    </div>
  );
};
