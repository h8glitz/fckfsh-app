import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../utils/i18n';
import { finishMiniGame } from '../../services/api';
import GameResultModal from './GameResultModal';

const ICON_COUNT = 10;
const MAX_SLOT = 6;
const STACK_OFFSET = 10;
const LEVELS_TO_GENERATE = 11; // Изменено с 10 на 6 (уровни 0-5)
const INITIAL_TILES = 12; // Увеличили базовое количество тайлов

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
    const tilesSet = new Set(); // Для отслеживания уникальных позиций
    const tiles = [];
    const baseSize = 3 + Math.floor((levelIndex + 3) / 2);
    const layers = Math.min(2, Math.floor(levelIndex / 2));
    const minTiles = Math.max(INITIAL_TILES, INITIAL_TILES + levelIndex * 3);
    
    // ИСПРАВЛЕНИЕ: Убедимся, что minTiles кратно 3 И кратно 6 для лучшего баланса
    let targetMinTiles = Math.ceil(minTiles / 6) * 6;
    
    // Если получилось слишком мало тайлов, увеличим до следующего числа кратного 6
    if (targetMinTiles < 12) {
      targetMinTiles = 12;
    }

    console.log(`Level ${levelIndex}: baseSize=${baseSize}, layers=${layers}, targetMinTiles=${targetMinTiles}`);

    // Генерируем начальные тайлы
    for (let z = 0; z < layers; z++) {
      for (let x = 0; x < baseSize - z; x++) {
        for (let y = 0; y < baseSize - z; y++) {
          const baseThreshold = 0.3 + z * 0.1 - levelIndex * 0.02;
          const threshold = z === 0 ? 0.05 : baseThreshold;
          if (Math.random() > threshold) {
            const key = `${x},${y},${z}`;
            if (!tilesSet.has(key)) {
              tiles.push({ x, y, z });
              tilesSet.add(key);
            }
          }
        }
      }
    }

    // ИСПРАВЛЕНИЕ: Добавляем тайлы до достижения targetMinTiles
    while (tiles.length < targetMinTiles) {
      let attempts = 0;
      const maxAttempts = 1000;
      let addedUnique = false;
      
      while (!addedUnique && attempts < maxAttempts) {
        const newX = getRandomInt(baseSize);
        const newY = getRandomInt(baseSize);
        const newZ = 0; // Добавляем на базовый слой
        const key = `${newX},${newY},${newZ}`;
        
        if (!tilesSet.has(key)) {
          tiles.push({ x: newX, y: newY, z: newZ });
          tilesSet.add(key);
          addedUnique = true;
        }
        attempts++;
      }
      
      if (!addedUnique) {
        // Если не можем найти уникальную позицию, расширим базовый размер
        const expandedSize = baseSize + 1;
        const newX = getRandomInt(expandedSize);
        const newY = getRandomInt(expandedSize);
        const newZ = 0;
        const key = `${newX},${newY},${newZ}`;
        
        if (!tilesSet.has(key)) {
          tiles.push({ x: newX, y: newY, z: newZ });
          tilesSet.add(key);
        } else {
          // В крайнем случае добавляем тайл в расширенную область
          tiles.push({ x: expandedSize, y: expandedSize, z: 0 });
          tilesSet.add(`${expandedSize},${expandedSize},0`);
        }
      }
    }

    // ИСПРАВЛЕНИЕ: Удаляем лишние тайлы, если их больше чем нужно
    // Но только если количество остается кратным 6
    while (tiles.length > targetMinTiles && (tiles.length - 6) >= targetMinTiles) {
      // Удаляем тайлы с самого верхнего слоя и с краев
      const sorted = [...tiles].sort((a, b) => 
        b.z - a.z || // Сначала по z (верхние слои)
        (b.x + b.y) - (a.x + a.y) || // Потом по удаленности от начала координат
        b.y - a.y || 
        b.x - a.x
      );
      
      // Удаляем по 6 тайлов за раз, чтобы сохранить кратность
      for (let i = 0; i < 6 && tiles.length > targetMinTiles; i++) {
        const removable = sorted[i];
        const idx = tiles.findIndex(
          (t) => t.x === removable.x && t.y === removable.y && t.z === removable.z
        );
        if (idx > -1) {
          const removed = tiles.splice(idx, 1)[0];
          tilesSet.delete(`${removed.x},${removed.y},${removed.z}`);
        }
      }
    }

    // Финальная проверка кратности 3
    while (tiles.length % 3 !== 0) {
      if (tiles.length % 3 === 1) {
        // Добавляем 2 тайла
        for (let i = 0; i < 2; i++) {
          const newX = getRandomInt(baseSize + 2);
          const newY = getRandomInt(baseSize + 2);
          const newZ = 0;
          const key = `${newX},${newY},${newZ}`;
          
          if (!tilesSet.has(key)) {
            tiles.push({ x: newX, y: newY, z: newZ });
            tilesSet.add(key);
          } else {
            tiles.push({ x: newX + i, y: newY + i, z: newZ });
            tilesSet.add(`${newX + i},${newY + i},${newZ}`);
          }
        }
      } else if (tiles.length % 3 === 2) {
        // Добавляем 1 тайл
        const newX = getRandomInt(baseSize + 2);
        const newY = getRandomInt(baseSize + 2);
        const newZ = 0;
        const key = `${newX},${newY},${newZ}`;
        
        if (!tilesSet.has(key)) {
          tiles.push({ x: newX, y: newY, z: newZ });
          tilesSet.add(key);
        } else {
          tiles.push({ x: newX + 1, y: newY + 1, z: newZ });
          tilesSet.add(`${newX + 1},${newY + 1},${newZ}`);
        }
      }
    }

    console.log(`Level ${levelIndex} generated: ${tiles.length} tiles (${tiles.length / 3} triples)`);

    // Нормализуем координаты (сдвигаем к началу координат)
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

  return tiles.map(tile => {
    // Если плитка уже скрыта (по ней кликнули), она остается скрытой и заблокированной
    if (tile.visible === false) {
      return { ...tile, isLocked: true };
    }

    // Проверяем, покрыта ли плитка сверху другими видимыми плитками
    const covered = tiles.some(
      (t) => t.visible && t.x === tile.x && t.y === tile.y && t.z > tile.z
    );

    // Проверяем, заблокирована ли плитка с боков другими видимыми плитками
    const leftBlock = tiles.some(
      (t) => t.visible && t.x === tile.x - 1 && t.y === tile.y && t.z === tile.z
    );

    const rightBlock = tiles.some(
      (t) => t.visible && t.x === tile.x + 1 && t.y === tile.y && t.z === tile.z
    );

    // Плитка заблокирована, если она покрыта или зажата с обеих сторон
    return {
      ...tile,
      isLocked: covered || (leftBlock && rightBlock),
    };
  });
};

const Match = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('games');
  const gameRef = useRef(null);

  // Уровень теперь начинается с 1
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [slot, setSlot] = useState([]);
  const [layout, setLayout] = useState([]);
  const [modal, setModal] = useState(null);
  const [isGameOver, setIsGameOver] = useState(false);
  const [glamReward, setGlamReward] = useState(0);
  const [isRewardClaimed, setIsRewardClaimed] = useState(false);
  const [levelsCompleted, setLevelsCompleted] = useState(0);

  const levels = useMemo(() => generateLevels(LEVELS_TO_GENERATE), []);
  const symbols = useMemo(() => Array.from({ length: ICON_COUNT }, (_, i) => i), []);

  // Добавляем проверку максимального уровня в startLevel
  const startLevel = useCallback(() => {
    // Если уровень больше 11, игра окончена
    if (level > LEVELS_TO_GENERATE) {
      setIsGameOver(true);
      return;
    }
    // Используем level - 1 для доступа к массиву, т.к. уровни 1-11, а индексы 0-10
    const raw = [...levels[level - 1]];
    if (!raw.length) {
      console.error('No tiles to render for level', level);
      return;
    }

    const tripleCount = raw.length / 3;
    
    // ИСПРАВЛЕНИЕ: Создаем pool правильно, чтобы каждый символ встречался ровно столько раз, сколько нужно
    const shuffledSymbols = shuffleArray(symbols);
    const pool = [];
    
    // Заполняем pool символами, распределяя их равномерно
    for (let i = 0; i < tripleCount; i++) {
      pool.push(shuffledSymbols[i % shuffledSymbols.length]);
    }
    
    // Создаем список символов, где каждый символ из pool повторяется ровно 3 раза
    const symbolsList = [];
    pool.forEach(symbol => {
      symbolsList.push(symbol, symbol, symbol);
    });
    
    // Перемешиваем финальный список
    const finalSymbolsList = shuffleArray(symbolsList);
    
    console.log('Level', level, 'tripleCount:', tripleCount, 'pool:', pool, 'finalSymbolsList length:', finalSymbolsList.length);
    
    // Проверим правильность распределения
    const symbolCounts = finalSymbolsList.reduce((acc, s) => ({ ...acc, [s]: (acc[s] || 0) + 1 }), {});
    console.log('Symbol distribution:', symbolCounts);
    
    // Убедимся, что каждый символ встречается кратно 3
    const isValid = Object.values(symbolCounts).every(count => count % 3 === 0);
    if (!isValid) {
      console.error('Invalid symbol distribution! Some symbols are not multiples of 3:', symbolCounts);
    }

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
        symbol: finalSymbolsList[idx],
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

  // Изменяем useEffect для проверки завершения уровня
  useEffect(() => {
    console.log('end-check useEffect: layout=', layout.length, 'slot=', slot.length, 'modal=', modal, 'level=', level);
    if (modal || !layout.length) return;

    const visibleTiles = layout.filter((t) => t.visible);
    console.log('end-check: visibleTiles=', visibleTiles.length);
    const unblocked = visibleTiles.filter((t) => !t.isLocked);
    console.log('end-check: unblocked=', unblocked.length);
    
    const visibleSymbols = visibleTiles.map(t => t.symbol);
    const allSymbolsToConsider = [...visibleSymbols, ...slot];
    const symbolCounts = allSymbolsToConsider.reduce(
      (acc, s) => ({ ...acc, [s]: (acc[s] || 0) + 1 }), {}
    );
    const noTriple = !Object.values(symbolCounts).some((c) => c >= 3);
    console.log('end-check: noTriple=', noTriple);


    // Проверка на завершение игры
    // Проверка на полную победу в игре
    // Проверка на полную победу в игре
    // Проверка на завершение уровня или полную победу
    if (layout.length > 0 && visibleTiles.length === 0) {
      if (level === LEVELS_TO_GENERATE) {
        setModal('win');
        setIsGameOver(true);
      } else {
        console.log('Level completed, advancing from level', level, 'to', level + 1);
        setCoins((c) => c + 20);
        setSlot([]);
        setModal(null);
        setLayout([]); // Очищаем layout, чтобы предотвратить повторный вызов
        setLevel((l) => l + 1);
        setLevelsCompleted((prev) => prev + 1);
      }
      return;
    }

    // Проверка на проигрыш
    const noValidMoves = slot.length >= MAX_SLOT || 
                        (unblocked.length === 0 && visibleTiles.length > 0);

    if (noValidMoves) {
      console.log('Game lost, setting modal=lose');
      setModal('lose');
      setIsGameOver(true);
    }
  }, [layout, slot, modal, level]);

  // Обработка получения награды при завершении игры
  useEffect(() => {
    const handleGameEnd = async () => {
      if (isGameOver && !isRewardClaimed) {
        try {
          const gameId = 2;
          // `levelsCompleted` - это точное количество пройденных уровней.
          // Это единственный источник правды для расчета награды.
          const scoreToSend = levelsCompleted * 5;

          console.log(`Завершение игры. Пройдено уровней: ${levelsCompleted}. Отправляем score: ${scoreToSend}`);

          const response = await finishMiniGame(gameId, scoreToSend);
          const earnedCoins = response.data.earnedCoins;
          console.log('Награда получена:', response.data);
          setGlamReward(earnedCoins);
          setIsRewardClaimed(true);
        } catch (error) {
          console.error('Ошибка при получении награды:', error);
          // В случае ошибки, все равно покажем корректно рассчитанную награду
          setGlamReward(levelsCompleted * 5);
          setIsRewardClaimed(true);
        }
      }
    };
    handleGameEnd();
  }, [isGameOver, isRewardClaimed, levelsCompleted]);

  return (
    <div className="flex flex-col items-center min-h-screen bg-[#e1e1e1] p-5 font-sans relativ pt-[90px]">
      {/* Модальное окно с результатами - размещаем на верхнем уровне */}
      <GameResultModal
        isOpen={isGameOver}
        score={score}
        glamReward={glamReward}
        title={t('game_over')}
      />
      
      <div className="text-lg mb-1">{t('score')}: {score}</div>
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