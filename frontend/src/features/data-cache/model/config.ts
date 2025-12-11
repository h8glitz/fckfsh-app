import { CacheKey, CacheConfig } from './types';

// Конфигурация кэша для каждого типа данных
export const CACHE_CONFIG: Record<CacheKey, CacheConfig> = {
  friends: {
    ttl: 5 * 60 * 1000, // 5 минут
    backgroundRefresh: true,
    refreshInterval: 2 * 60 * 1000, // 2 минуты
  },
  referralStats: {
    ttl: 10 * 60 * 1000, // 10 минут
    backgroundRefresh: true,
    refreshInterval: 5 * 60 * 1000, // 5 минут
  },
  allBrands: {
    ttl: 15 * 60 * 1000, // 15 минут
    backgroundRefresh: false,
  },
  userBrands: {
    ttl: 3 * 60 * 1000, // 3 минуты
    backgroundRefresh: true,
    refreshInterval: 3 * 60 * 1000, // 3 минуты
  },
  brandDetails: {
    ttl: 5 * 60 * 1000, // 5 минут
    backgroundRefresh: false,
  },
  userBalance: {
    ttl: 30 * 1000, // 30 секунд
    backgroundRefresh: true,
    refreshInterval: 30 * 1000, // 30 секунд
  },
  referralLink: {
    ttl: 24 * 60 * 60 * 1000, // 24 часа
    backgroundRefresh: false,
  },
  news: {
    ttl: 5 * 60 * 1000, // 5 минут
    backgroundRefresh: false,
  },
  newsDetails: {
    ttl: 10 * 60 * 1000, // 10 минут
    backgroundRefresh: false,
  },
  shopItems: {
    ttl: 15 * 60 * 1000, // 15 минут (товары обновляются редко)
    backgroundRefresh: false,
  },
  shopStatus: {
    ttl: 2 * 60 * 1000, // 2 минуты (для актуального таймера)
    backgroundRefresh: false,
  },
};

// Дефолтная конфигурация
export const DEFAULT_CACHE_CONFIG: CacheConfig = {
  ttl: 5 * 60 * 1000, // 5 минут по умолчанию
  backgroundRefresh: false,
};
