import { authFetch } from './apiUtils';

export const gameService = {
  getAvailableGames: async () => {
    return await authFetch('/games');
  },
  
  startClickerGame: async () => {
    return await authFetch('/games/clicker/start', { method: 'POST' });
  },
  
  registerClick: async (gameId) => {
    return await authFetch(`/games/clicker/${gameId}/click`, { method: 'POST' });
  },
  
  finishClickerGame: async (gameId) => {
    return await authFetch(`/games/clicker/${gameId}/finish`, { method: 'POST' });
  },
  
  startBrandGame: async (brandId, gameType) => {
    return await authFetch('/games/brand/start', {
      method: 'POST',
      body: JSON.stringify({ brandId, gameType })
    });
  },
  
  performBrandGameAction: async (gameId, actionType, actionValue) => {
    return await authFetch(`/games/brand/${gameId}/action`, {
      method: 'POST',
      body: JSON.stringify({ actionType, actionValue })
    });
  },
  
  getUserGames: async (status) => {
    const params = status ? `?status=${status}` : '';
    return await authFetch(`/games/user${params}`);
  },
  
  getUserGameStats: async () => {
    return await authFetch('/games/user/stats');
  }
};

export const getGameCooldowns = async () => {
  return await authFetch('/games/cooldowns');
};

export const startMiniGame = async (gameId) => {
  return await authFetch('/games/start', {
    method: 'POST',
    body: JSON.stringify({ gameId })
  });
};

export const finishMiniGame = async (gameId, score) => {
  return await authFetch('/games/finish', {
    method: 'POST',
    body: JSON.stringify({ gameId, score })
  });
};

export default gameService;