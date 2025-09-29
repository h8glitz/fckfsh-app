import { TilePosition, Tile, GAME_CONFIG } from './types';

export const getRandomInt = (n: number): number => Math.floor(Math.random() * n);

export const shuffleArray = <T>(arr: T[]): T[] => {
  const array = [...arr];
  for (let i = array.length - 1; i > 0; i--) {
    const j = getRandomInt(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

export const generateLevels = (count: number): TilePosition[][] => {
  const levels: TilePosition[][] = [];
  
  for (let levelIndex = 0; levelIndex < count; levelIndex++) {
    const tilesSet = new Set<string>();
    const tiles: TilePosition[] = [];
    const baseSize = 3 + Math.floor((levelIndex + 3) / 2);
    const layers = Math.min(2, Math.floor(levelIndex / 2));
    const minTiles = Math.max(GAME_CONFIG.INITIAL_TILES, GAME_CONFIG.INITIAL_TILES + levelIndex * 3);
    
    // Убедимся, что minTiles кратно 6 для лучшего баланса
    let targetMinTiles = Math.ceil(minTiles / 6) * 6;
    
    if (targetMinTiles < 12) {
      targetMinTiles = 12;
    }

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

    // Добавляем тайлы до достижения targetMinTiles
    while (tiles.length < targetMinTiles) {
      let attempts = 0;
      const maxAttempts = 1000;
      let addedUnique = false;
      
      while (!addedUnique && attempts < maxAttempts) {
        const newX = getRandomInt(baseSize);
        const newY = getRandomInt(baseSize);
        const newZ = 0;
        const key = `${newX},${newY},${newZ}`;
        
        if (!tilesSet.has(key)) {
          tiles.push({ x: newX, y: newY, z: newZ });
          tilesSet.add(key);
          addedUnique = true;
        }
        attempts++;
      }
      
      if (!addedUnique) {
        const expandedSize = baseSize + 1;
        const newX = getRandomInt(expandedSize);
        const newY = getRandomInt(expandedSize);
        const newZ = 0;
        const key = `${newX},${newY},${newZ}`;
        
        if (!tilesSet.has(key)) {
          tiles.push({ x: newX, y: newY, z: newZ });
          tilesSet.add(key);
        } else {
          tiles.push({ x: expandedSize, y: expandedSize, z: 0 });
          tilesSet.add(`${expandedSize},${expandedSize},0`);
        }
      }
    }

    // Удаляем лишние тайлы, сохраняя кратность 6
    while (tiles.length > targetMinTiles && (tiles.length - 6) >= targetMinTiles) {
      const sorted = [...tiles].sort((a, b) => 
        b.z - a.z ||
        (b.x + b.y) - (a.x + a.y) ||
        b.y - a.y || 
        b.x - a.x
      );
      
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

    // Нормализуем координаты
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

export const annotateTiles = (tiles: Tile[]): Tile[] => {
  if (!tiles.length) return [];

  return tiles.map(tile => {
    // Если плитка уже скрыта, она остается скрытой и заблокированной
    if (tile.visible === false) {
      return { ...tile, isLocked: true };
    }

    // Проверяем, покрыта ли плитка сверху другими видимыми плитками
    const covered = tiles.some(
      (t) => t.visible && t.x === tile.x && t.y === tile.y && t.z > tile.z
    );

    // Проверяем, заблокирована ли плитка с боков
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