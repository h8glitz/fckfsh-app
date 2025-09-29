// Типы для API сервисов
export interface EquippedItem {
  id: number;
  name: string;
  model3d: string;
  slot: string;
}

export interface GetUserEquippedItemsResponse {
  equippedItems: {
    [slot: string]: EquippedItem[];
  };
}

export interface UserItemService {
  getUserEquippedItems: (userId: number) => Promise<GetUserEquippedItemsResponse>;
}

export interface UserService {
  checkRewardStatus: () => Promise<{
    canClaim: boolean;
    nextReward?: {
      timestamp: number;
    };
  }>;
  claimReward: (language: string) => Promise<{
    success: boolean;
    message: string;
    newBalance: number;
    nextRewardTime: number;
  }>;
}

export interface AuthService {
  getWelcomeModalStatus: () => Promise<{
    hasSeenWelcomeModal: boolean;
  }>;
  updateWelcomeModalStatus: () => Promise<void>;
}

export interface PreloadService {
  // Добавьте типы для preloadService если они используются
}

export interface ApiServices {
  userItemService: UserItemService;
  userService: UserService;
  authService: AuthService;
  preloadService: PreloadService;
}