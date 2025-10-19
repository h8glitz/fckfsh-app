import type { GemConfig } from '../model/gameTypes';

export const GEMS: Record<number, GemConfig> = {
  1: { id: 1, size: 9, score: 2, nextType: 2, src: '/icons/merge/level_1.svg', name: 'Оранжевый' },
  2: {
    id: 2,
    size: 11,
    score: 4,
    nextType: 3,
    src: '/icons/merge/level_2.svg',
    name: 'Серебряный',
  },
  3: { id: 3, size: 13, score: 8, nextType: 4, src: '/icons/merge/level_3.svg', name: 'Голубой' },
  4: {
    id: 4,
    size: 15,
    score: 16,
    nextType: 5,
    src: '/icons/merge/level_4.svg',
    name: 'Фиолетовый',
  },
  5: {
    id: 5,
    size: 18,
    score: 32,
    nextType: 6,
    src: '/icons/merge/level_5.svg',
    name: 'Бриллиант',
  },
  6: { id: 6, size: 22, score: 64, nextType: 7, src: '/icons/merge/level_6.svg', name: 'Зеленый' },
  7: { id: 7, size: 26, score: 128, nextType: 8, src: '/icons/merge/level_7.svg', name: 'Красный' },
  8: {
    id: 8,
    size: 30,
    score: 256,
    nextType: 9,
    src: '/icons/merge/level_8.svg',
    name: 'Фиолетовый',
  },
  9: {
    id: 9,
    size: 34,
    score: 512,
    nextType: 10,
    src: '/icons/merge/level_9.svg',
    name: 'Голубой',
  },
  10: {
    id: 10,
    size: 38,
    score: 1024,
    nextType: null,
    src: '/icons/merge/level_10.svg',
    name: 'Розовый',
  },
};

// Кристаллы, которые могут падать сверху в начале игры
export const INITIAL_GEM_TYPES = [1, 2, 3];
