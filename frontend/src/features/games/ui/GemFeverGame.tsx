import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { finishMiniGame } from '@/services/api';
import { GameResultModal } from './GameResultModal';
import { triggerHapticFeedback, calculateDistance } from '../lib/gameUtils';
import { GEMS, INITIAL_GEM_TYPES } from '../config/gemConfig';
import { GameId, Gem } from '../model/gameTypes';

const BOARD_WIDTH = 100;
const BOARD_HEIGHT = 100;
const GEM_DROP_SPEED = 0.52;
const PHYSICS_TICK_MS = 1000 / 60;

const generateRandomGemType = () =>
  INITIAL_GEM_TYPES[Math.floor(Math.random() * INITIAL_GEM_TYPES.length)];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

export const GemFeverGame: React.FC = () => {
  const { t } = useTranslation('games');
  const navigate = useNavigate();

  const [score, setScore] = useState(0);
  const [currentGem, setCurrentGem] = useState<Gem | null>(null);
  const [nextGems, setNextGems] = useState<number[]>([]);
  const [gems, setGems] = useState<Gem[]>([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isGameWon, setIsGameWon] = useState(false);
  const [discoveredGemTypes, setDiscoveredGemTypes] = useState<number[]>([INITIAL_GEM_TYPES[0]]);
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const [rewardAmount, setRewardAmount] = useState(0);

  const boardRef = useRef<HTMLDivElement | null>(null);

  const seedNextGems = useCallback(() => {
    setNextGems((prev) => {
      const queue = [...prev];
      while (queue.length < 10) {
        queue.push(generateRandomGemType());
      }
      return queue;
    });
  }, []);

  const addNewCurrentGem = useCallback(() => {
    setNextGems((prev) => {
      const queue = [...prev];
      const nextType = queue.length ? queue.shift()! : generateRandomGemType();
      while (queue.length < 5) {
        queue.push(generateRandomGemType());
      }
      setCurrentGem({ id: `current-${Date.now()}`, type: nextType, x: 50, y: 5 });
      return queue;
    });
  }, []);

  const mergeGems = useCallback(
    (gemsToCheck: Gem[]): Gem[] => {
      const process = (list: Gem[]): Gem[] => {
        let updated = [...list];
        let merged = false;
        const collided = new Set<number | string>();

        for (let i = 0; i < updated.length; i += 1) {
          for (let j = i + 1; j < updated.length; j += 1) {
            const gemA = updated[i];
            const gemB = updated[j];

            if (collided.has(gemA.id) || collided.has(gemB.id) || gemA.type !== gemB.type) {
              continue;
            }

            const configA = GEMS[gemA.type];
            const configB = GEMS[gemB.type];
            if (!configA || !configB) {
              continue;
            }

            const distance = calculateDistance(gemA.x, gemA.y, gemB.x, gemB.y);
            const mergeDistance = Math.min(configA.size, configB.size) * 0.6;

            if (distance < mergeDistance) {
              merged = true;
              collided.add(gemA.id);
              collided.add(gemB.id);
              triggerHapticFeedback('medium');
              setScore((prev) => prev + configA.score);

              const nextType = configA.nextType;
              if (nextType) {
                const newGem: Gem = {
                  id: `${Date.now()}-${Math.random()}`,
                  type: nextType,
                  x: (gemA.x + gemB.x) / 2,
                  y: (gemA.y + gemB.y) / 2,
                };
                updated.push(newGem);

                setDiscoveredGemTypes((prev) =>
                  prev.includes(nextType) ? prev : [...prev, nextType]
                );
                const nextConfig = GEMS[nextType];
                if (nextConfig && !nextConfig.nextType) {
                  setIsGameWon(true);
                }
              }
            }
          }
        }

        if (!merged) {
          return updated;
        }

        const filtered = updated.filter((gem) => !collided.has(gem.id));
        return process(filtered);
      };

      if (isGameOver || isGameWon) {
        return gemsToCheck;
      }

      return process(gemsToCheck);
    },
    [isGameOver, isGameWon]
  );

  useEffect(() => {
    seedNextGems();
    addNewCurrentGem();
  }, [addNewCurrentGem, seedNextGems]);

  const handlePointerMove = useCallback(
    (event: React.TouchEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>) => {
      if (!boardRef.current || !currentGem || isGameOver) {
        return;
      }

      const rect = boardRef.current.getBoundingClientRect();
      const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;
      const gemConfig = GEMS[currentGem.type];
      if (!gemConfig) {
        return;
      }

      const halfSize = gemConfig.size / 2;
      const relativeX = ((clientX - rect.left) / rect.width) * BOARD_WIDTH;
      const clampedX = clamp(relativeX, halfSize, BOARD_WIDTH - halfSize);
      setCurrentGem((prev) => (prev ? { ...prev, x: clampedX } : prev));
    },
    [currentGem, isGameOver]
  );

  const handlePointerEnd = useCallback(() => {
    if (!currentGem || isGameOver) {
      return;
    }

    const gemToPlace: Gem = {
      ...currentGem,
      id: Date.now(),
    };

    setGems((prev) => mergeGems([...prev, gemToPlace]));
    setCurrentGem(null);

    setTimeout(() => {
      addNewCurrentGem();
    }, 300);
  }, [addNewCurrentGem, currentGem, isGameOver, mergeGems]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isGameOver) {
        return;
      }

      setGems((prev) => {
        if (!prev.length) {
          return prev;
        }

        let moved = false;
        const updated = prev.map((gem) => ({ ...gem }));

        updated.forEach((gem) => {
          const config = GEMS[gem.type];
          if (!config) {
            return;
          }
          const newY = gem.y + GEM_DROP_SPEED;
          const bottom = BOARD_HEIGHT - config.size / 2;
          if (newY < bottom) {
            gem.y = newY;
            moved = true;
          } else if (gem.y !== bottom) {
            gem.y = bottom;
            moved = true;
          }
        });

        for (let iteration = 0; iteration < 3; iteration += 1) {
          for (let i = 0; i < updated.length; i += 1) {
            for (let j = i + 1; j < updated.length; j += 1) {
              const gemA = updated[i];
              const gemB = updated[j];
              const configA = GEMS[gemA.type];
              const configB = GEMS[gemB.type];
              if (!configA || !configB) {
                continue;
              }

              const dx = gemB.x - gemA.x;
              const dy = gemB.y - gemA.y;
              const distance = Math.sqrt(dx * dx + dy * dy);

              if (gemA.type === gemB.type) {
                if (distance < configA.size + configB.size) {
                  const attraction = 0.01;
                  gemA.x += dx * attraction;
                  gemA.y += dy * attraction;
                  gemB.x -= dx * attraction;
                  gemB.y -= dy * attraction;
                  moved = true;
                }
                continue;
              }

              const minDistance = (configA.size + configB.size) / 2;
              if (distance < minDistance && distance > 0) {
                moved = true;
                const overlap = (minDistance - distance) / 2;
                const angle = Math.atan2(dy, dx);

                const moveX = overlap * Math.cos(angle);
                const moveY = overlap * Math.sin(angle);

                gemA.x = clamp(gemA.x - moveX, configA.size / 2, BOARD_WIDTH - configA.size / 2);
                gemA.y = clamp(gemA.y - moveY, configA.size / 2, BOARD_HEIGHT - configA.size / 2);

                gemB.x = clamp(gemB.x + moveX, configB.size / 2, BOARD_WIDTH - configB.size / 2);
                gemB.y = clamp(gemB.y + moveY, configB.size / 2, BOARD_HEIGHT - configB.size / 2);
              }
            }
          }
        }

        return moved ? mergeGems(updated) : prev;
      });
    }, PHYSICS_TICK_MS);

    return () => clearInterval(interval);
  }, [isGameOver, mergeGems]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      for (const gem of gems) {
        const config = GEMS[gem.type];
        if (!config) {
          continue;
        }
        if (gem.y - config.size / 2 < 15) {
          setIsGameOver(true);
          return;
        }
      }
    }, 1500);

    return () => clearTimeout(timeout);
  }, [gems]);

  useEffect(() => {
    const awardReward = async () => {
      if ((isGameOver || isGameWon) && !rewardClaimed) {
        const gemsForReward = discoveredGemTypes.filter((id) => id >= 1 && id <= 10);
        let calculatedReward = gemsForReward.length * 2;
        if (discoveredGemTypes.includes(10)) {
          calculatedReward += 5;
        }
        const finalReward = Math.min(calculatedReward, 25);

        try {
          const response = await finishMiniGame(GameId.GEM_FEVER, finalReward);
          const earned = response?.data?.earnedCoins ?? finalReward;
          setRewardAmount(earned);
        } catch (error) {
          console.error('Не удалось завершить мини-игру GemFever', error);
          setRewardAmount(finalReward);
        } finally {
          setRewardClaimed(true);
        }
      }
    };

    awardReward();
  }, [discoveredGemTypes, isGameOver, isGameWon, rewardClaimed]);

  const resetGame = useCallback(() => {
    setGems([]);
    setScore(0);
    setIsGameOver(false);
    setIsGameWon(false);
    setDiscoveredGemTypes([INITIAL_GEM_TYPES[0]]);
    setRewardClaimed(false);
    setRewardAmount(0);
    seedNextGems();
    addNewCurrentGem();
  }, [addNewCurrentGem, seedNextGems]);

  const modalOpen = isGameOver || isGameWon;

  return (
    <div className="relative flex min-h-screen select-none flex-col items-center justify-start bg-[#e8e8e8] text-white">
      {modalOpen && (
        <div className="fixed inset-0 z-[9999]">
          <GameResultModal
            isOpen={modalOpen}
            score={score}
            glamReward={rewardAmount}
            title={isGameWon ? t('game_won') : t('game_over')}
            onClose={() => {
              navigate('/games');
              resetGame();
            }}
          />
        </div>
      )}

      <div className="relative flex h-screen w-full max-w-md flex-col bg-[#e8e8e8]">
        <div className="z-10 flex items-center justify-between px-4 pb-4 pt-[120px]">
          <button
            onClick={() => navigate(-1)}
            className="flex h-10 w-10 items-center justify-center"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20 12H4M4 12L10 18M4 12L10 6"
                stroke="black"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <div className="rounded-full bg-[#333333] px-8 py-1 font-bold text-white">
            {t('score') || 'Счёт'}: {score}
          </div>

          <div className="flex h-8 w-8 items-center justify-center">
            {nextGems.length > 0 && (
              <img src={GEMS[nextGems[0]].src} alt="Next gem" className="h-8 w-8 object-contain" />
            )}
          </div>
        </div>

        <div className="flex-1 px-4 pb-4 pt-8">
          <div className="relative mx-auto w-full">
            <div className="border-[2px] border-[#c0c0c0] bg-white shadow-md">
              <div
                className="relative h-[30rem] w-full overflow-hidden"
                ref={boardRef}
                onTouchMove={handlePointerMove}
                onMouseMove={handlePointerMove}
                onTouchEnd={handlePointerEnd}
                onMouseUp={handlePointerEnd}
              >
                <div className="absolute left-0 top-0 h-2 w-full bg-[#c0c0c0]" />
                <div className="absolute left-0 top-0 h-full w-2 bg-[#c0c0c0]" />
                <div className="absolute right-0 top-0 h-full w-2 bg-[#c0c0c0]" />

                {gems.map((gem) => {
                  const config = GEMS[gem.type];
                  if (!config) {
                    return null;
                  }
                  return (
                    <div
                      key={gem.id}
                      className="absolute drop-shadow-lg"
                      style={{
                        left: `${gem.x}%`,
                        top: `${gem.y}%`,
                        width: `${config.size}%`,
                        height: `${config.size}%`,
                        transform: 'translate(-50%, -50%)',
                        zIndex: Math.floor(config.size),
                        filter: 'drop-shadow(0 4px 3px rgba(0, 0, 0, 0.2))',
                      }}
                    >
                      <img
                        src={config.src}
                        alt={config.name}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  );
                })}

                {currentGem && (
                  <div
                    className="absolute drop-shadow-lg"
                    style={{
                      left: `${currentGem.x}%`,
                      top: `${currentGem.y}%`,
                      width: `${GEMS[currentGem.type].size}%`,
                      height: `${GEMS[currentGem.type].size}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: 100,
                      filter: 'drop-shadow(0 4px 3px rgba(0, 0, 0, 0.2))',
                    }}
                  >
                    <img
                      src={GEMS[currentGem.type].src}
                      alt={GEMS[currentGem.type].name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="h-2 w-full bg-[#c0c0c0]" />
          </div>

          <div className="mt-4 flex w-full justify-center">
            <div className="flex items-center space-x-2 rounded-full bg-white py-2 px-3 shadow-md">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((gemId) =>
                discoveredGemTypes.includes(gemId) ? (
                  <img
                    key={gemId}
                    src={GEMS[gemId].src}
                    alt={GEMS[gemId].name}
                    className="h-7 w-7 flex-shrink-0"
                  />
                ) : null
              )}

              <div className="ml-2 rounded-full bg-white p-1">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M9 6L15 12L9 18"
                    stroke="#333333"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
