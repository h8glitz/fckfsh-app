import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { finishMiniGame } from '../../services/api';
import GameResultModal from './GameResultModal';

const ICON_COUNT = 10;
const MAX_SLOT = 6;
const STACK_OFFSET = 10;
const LEVELS_TO_GENERATE = 10;
const INITIAL_TILES = 9;

const getRandomInt = (n) => Math.floor(Math.random() * n);
const shuffleArray = (arr) => {
  const array = [...arr];
  for (let i = array.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

const generateLevels = (count) => {
  const levels = [];
  for (let levelIndex = 0; levelIndex < count; levelIndex++) {
    const tiles = [];
    const baseSize = 3 + Math.floor((levelIndex + 3) / 2);
    const layers = Math.min(2, Math.floor(levelIndex / 2));
    const minTiles = Math.max(INITIAL_TILES, INITIAL_TILES + levelIndex * 3);

    for (let z = 0; z < layers; z++) {
      for (let x = 0; x < baseSize - z; x++) {
        for (let y = 0; y < baseSize - z; y++) {
          const threshold = 0.3 + z * 0.1 - levelIndex * 0.02;
          if (Math.random() > threshold) tiles.push({ x, y, z });
        }
      }
    }

    while (tiles.length < minTiles || tiles.length % 3 !== 0) {
      if (tiles.length < minTiles) {
        const x = getRandomInt(baseSize);
        const y = getRandomInt(baseSize);
        if (!tiles.some((t) => t.x === x && t.y === y && t.z === 0)) {
          tiles.push({ x, y, z: 0 });
        }
      } else {
        const sorted = [...tiles].sort((a, b) => b.z - a.z);
        const removable = sorted[0];
        const idx = tiles.findIndex(
          (t) => t.x === removable.x && t.y === removable.y && t.z === removable.z
        );
        if (idx > -1) tiles.splice(idx, 1);
      }
    }

    const minX = Math.min(...tiles.map((t) => t.x));
    const minY = Math.min(...tiles.map((t) => t.y));
    tiles.forEach((t) => {
      t.x -= minX;
      t.y -= minY;
    });

    levels.push(tiles);
  }
  return levels;
};

const annotateTiles = (tiles) => {
  if (!tiles.length) return [];
  const topMap = new Map();
  tiles.forEach((t) => {
    const key = `${t.x},${t.y}`;
    if (!topMap.has(key) || topMap.get(key).z < t.z) topMap.set(key, t);
  });

  return tiles.map((tile) => {
    const key = `${tile.x},${tile.y}`;
    const top = topMap.get(key);
    const visible = top.id === tile.id && tile.visible !== false;
    const covered = tiles.some(
      (t) => t.visible && t.x === tile.x && t.y === tile.y && t.z > tile.z
    );
    const leftBlock = tiles.some(
      (t) => t.visible && t.x === tile.x - 1 && t.y === tile.y && t.z === tile.z
    );
    const rightBlock = tiles.some(
      (t) => t.visible && t.x === tile.x + 1 && t.y === tile.y && t.z === tile.z
    );

    return {
      ...tile,
      visible,
      isLocked: visible && (covered || (leftBlock && rightBlock)),
    };
  });
};

const Match = () => {
  const navigate = useNavigate();
  const gameRef = useRef(null);

  const [level, setLevel] = useState(0);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [slot, setSlot] = useState([]);
  const [layout, setLayout] = useState([]);
  const [modal, setModal] = useState(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [glamReward, setGlamReward] = useState(0);
  const [isRewardClaimed, setIsRewardClaimed] = useState(false);
  const [isExited, setIsExited] = useState(false);

  const levels = useMemo(() => generateLevels(LEVELS_TO_GENERATE), []);
  const symbols = useMemo(() => Array.from({ length: ICON_COUNT }, (_, i) => i), []);

  // Настройка обработчика для кнопки "назад" Telegram WebApp
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg && tg.BackButton) {
      // Сохраняем оригинальный обработчик
      const originalBackHandler = tg.BackButton.onClick;
      
      // Устанавливаем свой обработчик
      tg.BackButton.onClick(() => {
        if (!isGameOver && !isExited) {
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

  const startLevel = useCallback(() => {
    const raw = [...levels[level % levels.length]];
    if (!raw.length) {
      console.error('No tiles to render for level', level);
      return;
    }

    const tripleCount = raw.length / 3;
    // Генерируем pool, повторяя символы по модулю длины массива
    const shuffledSymbols = shuffleArray(symbols);
    const pool = Array.from({ length: tripleCount }, (_, i) => shuffledSymbols[i % shuffledSymbols.length]);
    const symbolsList = shuffleArray(pool.flatMap((s) => [s, s, s]));

    const { width: cw, height: ch } = gameRef.current.getBoundingClientRect();
    const maxX = Math.max(...raw.map((t) => t.x));
    const maxY = Math.max(...raw.map((t) => t.y));
    const maxZ = Math.max(...raw.map((t) => t.z));

    let tileSize = Math.min(
      (cw - STACK_OFFSET * maxZ) / (maxX + 1.5),
      (ch - STACK_OFFSET * maxZ) / (maxY + 1.5),
      60
    ) || 40;

    const gridW = (maxX + 1) * tileSize;
    const gridH = (maxY + 1) * tileSize;
    const shiftX = (cw - gridW) / 2;
    const shiftY = (ch - gridH) / 2 + (STACK_OFFSET * maxZ) / 2;

    const tiles = raw.map((pos, idx) => {
      const { x, y, z } = pos;
      const dx = (z * STACK_OFFSET) / 2;
      const dy = (-z * STACK_OFFSET) / 2;
      return {
        ...pos,
        id: idx,
        symbol: symbolsList[idx],
        visible: true,
        width: tileSize,
        height: tileSize,
        left: shiftX + x * tileSize + dx,
        top: shiftY + y * tileSize + dy,
        zIndex: z * 100 + y,
      };
    });

    setLayout(annotateTiles(tiles));
  }, [level, levels, symbols]);

  useEffect(startLevel, [startLevel]);

  useEffect(() => {
    console.log('resize listener');
    const onResize = () => {
      if (!gameRef.current) return;
      const { width: cw, height: ch } = gameRef.current.getBoundingClientRect();
      setLayout((current) => {
        if (!current.length) return current;
        const maxX = Math.max(...current.map((t) => t.x));
        const maxY = Math.max(...current.map((t) => t.y));
        const maxZ = Math.max(...current.map((t) => t.z));
        let tileSize = Math.min(
          (cw - STACK_OFFSET * maxZ) / (maxX + 1.5),
          (ch - STACK_OFFSET * maxZ) / (maxY + 1.5),
          60
        ) || 40;
        const gridW = (maxX + 1) * tileSize;
        const gridH = (maxY + 1) * tileSize;
        const shiftX = (cw - gridW) / 2;
        const shiftY = (ch - gridH) / 2 + (STACK_OFFSET * maxZ) / 2;
        return current.map((t) => ({
          ...t,
          width: tileSize,
          height: tileSize,
          left: shiftX + t.x * tileSize + (t.z * STACK_OFFSET) / 2,
          top: shiftY + t.y * tileSize - (t.z * STACK_OFFSET) / 2,
        }));
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const checkSlotForTriples = useCallback((currentSlot) => {
    const counts = currentSlot.reduce((acc, s) => ({ ...acc, [s]: (acc[s] || 0) + 1 }), {});
    let changed = false;
    const next = [...currentSlot];

    Object.entries(counts).forEach(([sym, cnt]) => {
      if (cnt >= 3) {
        changed = true;
        let removed = 0;
        for (let i = next.length - 1; i >= 0 && removed < 3; i--) {
          if (next[i] === Number(sym)) {
            next.splice(i, 1);
            removed++;
          }
        }
      }
    });

    if (changed) {
      setScore((s) => s + 10);
      setCoins((c) => c + 2);
      console.log('checkSlotForTriples: removed triple, new score=', score, 'coins=', coins);
      setSlot(next);
      checkSlotForTriples(next);
    }
  }, [coins, score]);

  const onTileClick = (id) => {
    const tile = layout.find((t) => t.id === id);
    if (!tile || !tile.visible || tile.isLocked) return;
    if (slot.length >= MAX_SLOT) {
      setIsGameOver(true);
      return;
    }

    setLayout(annotateTiles(
      layout.map((t) => t.id === id ? { ...t, visible: false } : t)
    ));
    const nextSlot = [...slot, tile.symbol];
    setSlot(nextSlot);
    checkSlotForTriples(nextSlot);
  };

  useEffect(() => {
    console.log('end-check useEffect: layout=', layout.length, 'slot=', slot.length, 'modal=', modal, 'level=', level);
    if (modal) return;
    const visibleTiles = layout.filter((t) => t.visible);
    console.log('end-check: visibleTiles=', visibleTiles.length);
    const unblocked = visibleTiles.filter((t) => !t.isLocked);
    console.log('end-check: unblocked=', unblocked.length);
    const symbolCounts = [...layout, ...slot].reduce(
      (acc, t) => ({ ...acc, [t.symbol]: (acc[t.symbol] || 0) + 1 }), {}
    );
    console.log('end-check: symbolCounts=', symbolCounts);
    const noTriple = !Object.values(symbolCounts).some((c) => c >= 3);
    console.log('end-check: noTriple=', noTriple);

    if (visibleTiles.length === 0) {
      console.log('All tiles removed, advancing from level', level, 'to', level + 1);
      setCoins((c) => c + 20);
      setSlot([]);
      setModal(null);
      setLevel((l) => l + 1);
      return;
    }
    if (slot.length >= MAX_SLOT || unblocked.length === 0 || noTriple) {
      console.log('Game lost, setting modal=lose');
      setModal('lose');
      setIsGameOver(true);
    }
  }, [layout, slot, modal, level, levels.length]);
  
  // Обработка получения награды при завершении игры
  useEffect(() => {
    const handleGameEnd = async () => {
      if ((isGameOver || isExited) && !isRewardClaimed) {
        try {
          // ID для Match (маджонг) = 2, как указано в Games.jsx
          const gameId = 2;
          // Расчет награды: используем накопленные coins как глэмы
          const earnedGlams = isExited ? Math.max(5, Math.floor(coins / 2)) : coins; // Меньше глэмов при выходе
          // Расчет процента выполнения для API (до 100%)
          const normalizedScore = Math.min(100, score);
          
          console.log(`${isExited ? 'Выход из' : 'Завершаем'} игру Match: gameId=${gameId}, score=${normalizedScore}, ожидаемые глэмы=${earnedGlams}`);
          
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
          setGlamReward(isExited ? Math.max(5, Math.floor(coins / 2)) : coins);
          setIsRewardClaimed(true);
        }
      }
    };
    
    handleGameEnd();
  }, [isGameOver, isExited, isRewardClaimed, score, coins]);

  // Обработчик выхода из игры
  const handleExit = () => {
    if (!isGameOver && !isExited) {
      setIsExited(true);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="flex flex-col items-center min-h-screen bg-[#e1e1e1] p-5 font-sans relativ pt-[90px]">
      {/* Модальное окно с результатами - размещаем на верхнем уровне */}
      <GameResultModal 
        isOpen={isGameOver || isExited}
        score={score}
        glamReward={glamReward}
        title={isExited ? "Вы вышли из игры" : "Игра завершена"}
      />
      
      <div className="text-lg mb-1">Очки: {score}</div>
      <div ref={gameRef} className="relative w-full max-w-[600px] h-[500px] bg-[#cecfd1] rounded-2xl shadow-md overflow-hidden">
        {layout.map((t) => t.visible && (
          <div
            key={t.id}
            className={`absolute bg-white rounded-md shadow-md cursor-pointer select-none flex items-center justify-center transition-transform ${t.isLocked ? 'opacity-50 pointer-events-none' : 'hover:scale-105'}`}
            style={{ left: t.left, top: t.top, width: t.width, height: t.height, zIndex: t.zIndex }}
            onClick={() => onTileClick(t.id)}
          >
            <img src={`/icons/match/${t.symbol}.svg`} alt="tile" style={{ width: t.width * 0.66, height: t.height * 0.66 }} />
          </div>
        ))}
      </div>
      <div className="flex gap-1 mt-12 p-2 w-full max-w-[540px] h-[80px] bg-[#b9b7ba] rounded-2xl overflow-x-auto">
        {slot.map((sym, i) => (
          <div key={i} className="w-14 h-14 bg-white rounded-md flex-shrink-0 flex items-center justify-center">
            <img src={`/icons/match/${sym}.svg`} alt={sym} className="w-10 h-10" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Match;
