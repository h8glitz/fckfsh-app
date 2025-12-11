import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/utils/i18n';
import { finishMiniGame } from '@/services/api';
import { GameResultModal } from './GameResultModal';
import { GAME_CONFIG, MatchTile } from '../model/gameTypes';
import { annotateTiles, generateLevels } from '../model/match/utils';
import { triggerHapticFeedback } from '../lib/gameUtils';
import { GameId } from '../model/gameTypes';

type MatchModalState = 'win' | 'lose' | null;

type TilePosition = {
  x: number;
  y: number;
  z: number;
};

const resolveTriples = (slot: number[]) => {
  let updatedSlot = [...slot];
  let removedTriples = 0;
  let changed = false;

  const counts = updatedSlot.reduce<Record<number, number>>((acc, symbol) => {
    acc[symbol] = (acc[symbol] ?? 0) + 1;
    return acc;
  }, {});

  Object.entries(counts).forEach(([rawSymbol, count]) => {
    const symbol = Number(rawSymbol);
    if (count >= 3) {
      const toRemove = Math.floor(count / 3) * 3;
      if (toRemove <= 0) {
        return;
      }

      changed = true;
      removedTriples += toRemove / 3;
      let remaining = toRemove;
      updatedSlot = updatedSlot.filter((value) => {
        if (value === symbol && remaining > 0) {
          remaining -= 1;
          return false;
        }
        return true;
      });
    }
  });

  return {
    updatedSlot,
    removedTriples,
    changed,
  };
};

export const MatchGame: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('games');
  const containerRef = useRef<HTMLDivElement | null>(null);

  const levels = useMemo(() => generateLevels(GAME_CONFIG.LEVELS_TO_GENERATE), []);
  const symbols = useMemo(
    () => Array.from({ length: GAME_CONFIG.ICON_COUNT }, (_, index) => index),
    []
  );

  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [slot, setSlot] = useState<number[]>([]);
  const [layout, setLayout] = useState<MatchTile[]>([]);
  const [modal, setModal] = useState<MatchModalState>(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [glamReward, setGlamReward] = useState(0);
  const [isRewardClaimed, setIsRewardClaimed] = useState(false);
  const [levelsCompleted, setLevelsCompleted] = useState(0);

  const startLevel = useCallback(() => {
    if (level > GAME_CONFIG.LEVELS_TO_GENERATE) {
      setIsGameOver(true);
      setModal('win');
      return;
    }

    const container = containerRef.current;
    const positions: TilePosition[] = levels[level - 1] ?? [];

    if (!container || !positions.length) {
      return;
    }

    const { width: containerWidth, height: containerHeight } = container.getBoundingClientRect();

    const tripleCount = positions.length / 3;
    const pool: number[] = [];

    for (let index = 0; index < tripleCount; index++) {
      pool.push(symbols[index % symbols.length]);
    }

    const symbolsList: number[] = [];
    pool.forEach((symbol) => {
      symbolsList.push(symbol, symbol, symbol);
    });

    const shuffledSymbols = [...symbolsList];
    for (let index = shuffledSymbols.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffledSymbols[index], shuffledSymbols[swapIndex]] = [
        shuffledSymbols[swapIndex],
        shuffledSymbols[index],
      ];
    }

    const maxX = Math.max(...positions.map((tile) => tile.x));
    const maxY = Math.max(...positions.map((tile) => tile.y));
    const maxZ = Math.max(...positions.map((tile) => tile.z));

    const tileSize =
      Math.min(
        (containerWidth - GAME_CONFIG.STACK_OFFSET * maxZ) / (maxX + 1.5),
        (containerHeight - GAME_CONFIG.STACK_OFFSET * maxZ) / (maxY + 1.5),
        60
      ) || 40;

    const gridWidth = (maxX + 1) * tileSize;
    const gridHeight = (maxY + 1) * tileSize;
    const shiftX = (containerWidth - gridWidth) / 2;
    const shiftY = (containerHeight - gridHeight) / 2 + (GAME_CONFIG.STACK_OFFSET * maxZ) / 2;

    const tiles: MatchTile[] = positions.map((position, index) => {
      const dx = (position.z * GAME_CONFIG.STACK_OFFSET) / 2;
      const dy = (-position.z * GAME_CONFIG.STACK_OFFSET) / 2;

      return {
        ...position,
        id: index,
        symbol: shuffledSymbols[index],
        visible: true,
        width: tileSize,
        height: tileSize,
        left: shiftX + position.x * tileSize + dx,
        top: shiftY + position.y * tileSize + dy,
        zIndex: position.z * 100 + position.y,
      };
    });

    setLayout(annotateTiles(tiles));
  }, [level, levels, symbols]);

  useEffect(() => {
    startLevel();
  }, [startLevel]);

  useEffect(() => {
    const handleResize = () => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const bounds = container.getBoundingClientRect();
      setLayout((current) => {
        if (!current.length) {
          return current;
        }

        const maxX = Math.max(...current.map((tile) => tile.x));
        const maxY = Math.max(...current.map((tile) => tile.y));
        const maxZ = Math.max(...current.map((tile) => tile.z));

        const tileSize =
          Math.min(
            (bounds.width - GAME_CONFIG.STACK_OFFSET * maxZ) / (maxX + 1.5),
            (bounds.height - GAME_CONFIG.STACK_OFFSET * maxZ) / (maxY + 1.5),
            60
          ) || 40;

        const gridWidth = (maxX + 1) * tileSize;
        const gridHeight = (maxY + 1) * tileSize;
        const shiftX = (bounds.width - gridWidth) / 2;
        const shiftY = (bounds.height - gridHeight) / 2 + (GAME_CONFIG.STACK_OFFSET * maxZ) / 2;

        return current.map((tile) => ({
          ...tile,
          width: tileSize,
          height: tileSize,
          left: shiftX + tile.x * tileSize + (tile.z * GAME_CONFIG.STACK_OFFSET) / 2,
          top: shiftY + tile.y * tileSize - (tile.z * GAME_CONFIG.STACK_OFFSET) / 2,
        }));
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSlotUpdate = useCallback((nextSlot: number[]) => {
    const { updatedSlot, removedTriples, changed } = resolveTriples(nextSlot);

    if (changed) {
      triggerHapticFeedback('medium');
      setScore((prev) => prev + removedTriples * 10);
      setSlot(updatedSlot);
    } else {
      setSlot(updatedSlot);
    }
  }, []);

  const handleTileClick = useCallback(
    (tileId: number) => {
      if (isGameOver) {
        return;
      }

      const tile = layout.find((item) => item.id === tileId);
      if (!tile || !tile.visible || tile.isLocked) {
        return;
      }

      if (slot.length >= GAME_CONFIG.MAX_SLOT) {
        setIsGameOver(true);
        setModal('lose');
        return;
      }

      setLayout((prev) =>
        annotateTiles(prev.map((item) => (item.id === tileId ? { ...item, visible: false } : item)))
      );

      const nextSlot = [...slot, tile.symbol];
      handleSlotUpdate(nextSlot);
    },
    [handleSlotUpdate, isGameOver, layout, slot]
  );

  useEffect(() => {
    if (!layout.length || modal) {
      return;
    }

    const visibleTiles = layout.filter((tile) => tile.visible);

    if (visibleTiles.length === 0) {
      if (level === GAME_CONFIG.LEVELS_TO_GENERATE) {
        setModal('win');
        setIsGameOver(true);
      } else {
        setSlot([]);
        setLevel((prev) => prev + 1);
        setLevelsCompleted((prev) => prev + 1);
      }
      return;
    }

    const unblocked = visibleTiles.filter((tile) => !tile.isLocked);
    const noValidMoves =
      slot.length >= GAME_CONFIG.MAX_SLOT || (unblocked.length === 0 && visibleTiles.length > 0);

    if (noValidMoves) {
      setModal('lose');
      setIsGameOver(true);
    }
  }, [layout, level, modal, slot]);

  useEffect(() => {
    const claimReward = async () => {
      if (!isGameOver || isRewardClaimed) {
        return;
      }

      try {
        const scoreToSend = levelsCompleted * 5;
        const response = await finishMiniGame(GameId.MATCH, scoreToSend);
        const earnedCoins = response?.data?.earnedCoins ?? scoreToSend;
        setGlamReward(earnedCoins);
      } catch (error) {
        console.error('Не удалось завершить мини-игру Match', error);
        setGlamReward(levelsCompleted * 5);
      } finally {
        setIsRewardClaimed(true);
      }
    };

    claimReward();
  }, [isGameOver, isRewardClaimed, levelsCompleted]);

  return (
    <div className="flex min-h-screen flex-col items-center bg-game-light px-5 pb-10 pt-[90px] font-sans">
      <GameResultModal
        isOpen={isGameOver}
        score={score}
        glamReward={glamReward}
        title={modal === 'win' ? t('game_won') : t('game_over')}
        onClose={() => navigate('/games')}
      />

      <div className="mb-4 text-lg font-semibold">
        {t('score') || 'Счёт'}: {score}
      </div>

      <div
        ref={containerRef}
        className="relative h-[500px] w-full max-w-[600px] overflow-hidden rounded-2xl bg-game-medium shadow-md"
      >
        {layout.map(
          (tile) =>
            tile.visible && (
              <div
                key={tile.id}
                className={`absolute flex select-none items-center justify-center rounded-md bg-bg-surface shadow-md transition-transform ${tile.isLocked ? 'pointer-events-none opacity-50' : 'cursor-pointer hover:scale-105'}`}
                style={{
                  left: tile.left,
                  top: tile.top,
                  width: tile.width,
                  height: tile.height,
                  zIndex: tile.zIndex,
                }}
                onClick={() => handleTileClick(tile.id)}
              >
                <img
                  src={`/icons/match/${tile.symbol}.svg`}
                  alt={`tile-${tile.symbol}`}
                  style={{ width: tile.width * 0.66, height: tile.height * 0.66 }}
                />
              </div>
            )
        )}
      </div>

      <div className="mt-12 flex h-[80px] w-full max-w-[540px] gap-1 overflow-x-auto rounded-2xl bg-game-dark p-2">
        {slot.map((symbol, index) => (
          <div
            key={`${symbol}-${index}`}
            className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-md bg-bg-surface"
          >
            <img src={`/icons/match/${symbol}.svg`} alt={`slot-${symbol}`} className="h-10 w-10" />
          </div>
        ))}
      </div>
    </div>
  );
};
