/**
 * Type declarations for api.js
 */

export interface FetchOptions extends RequestInit {
  headers?: Record<string, string>;
}

/**
 * Authenticated fetch wrapper
 */
export function authFetch<T = any>(
  url: string,
  options?: FetchOptions
): Promise<T>;

/**
 * Token management functions
 */
export function setToken(token: string): void;
export function getToken(): string | null;
export function removeToken(): void;

/**
 * Mini-games API
 */
export function getGameCooldowns(): Promise<{ data: any }>;
export function startMiniGame(gameId: number): Promise<{ data: any }>;
export function finishMiniGame(gameId: number, score: number): Promise<{ data: any }>;

/**
 * Auth Service
 */
export const authService: {
  loginByTelegramId: (userData: any) => Promise<any>;
  checkTelegramUser: (telegramId: string | number) => Promise<any>;
  getProfile: () => Promise<any>;
  updateProfile: (profileData: any) => Promise<any>;
  getFriends: (params?: any) => Promise<any>;
  generateFriendReferralLink: () => Promise<{ referralLink: string; referralCode: string }>;
  processReferral: (referralCode: string) => Promise<any>;
  getReferralStats: () => Promise<any>;
  getUserProfile: (userId: number) => Promise<any>;
  getWelcomeModalStatus: () => Promise<any>;
  updateWelcomeModalStatus: () => Promise<any>;
};

/**
 * Brand Service
 */
export const brandService: {
  getAllBrands: () => Promise<any[]>;
  getUserBrands: () => Promise<any[]>;
  getBrandById: (brandId: number) => Promise<any>;
  checkBrandRequestStatus: (brandId: number) => Promise<any>;
  createBrand: (brandData: { name: string; description?: string; logo?: File }) => Promise<any>;
  updateBrand: (brandId: number, brandData: any) => Promise<any>;
  deleteBrand: (brandId: number) => Promise<void>;
  getBrandStats: (brandId: number) => Promise<any>;
  inviteUser: (brandId: number, userId: number, role: string) => Promise<any>;
  getBrandInvites: (brandId: number) => Promise<any[]>;
  acceptInvite: (inviteId: number) => Promise<any>;
  rejectInvite: (inviteId: number) => Promise<any>;
  leaveBrand: (brandId: number) => Promise<any>;
  improveBrandStat: (brandId: number, statType: string, amount: number) => Promise<any>;
  generateBrandReferralLink: (brandId: number, role?: string) => Promise<any>;
  processBrandReferralLink: (referralCode: string) => Promise<any>;
  requestJoinBrand: (brandId: number, userId: number) => Promise<any>;
  approveMemberRequest: (inviteId: number) => Promise<any>;
  rejectMemberRequest: (inviteId: number) => Promise<any>;
  removeMember: (memberId: number) => Promise<any>;
  promoteMember: (memberId: number, role: string) => Promise<any>;
};

/**
 * Shop Service
 */
export const shopService: {
  getShopItems: (filters?: any) => Promise<any[]>;
  purchaseItem: (itemId: number, quantity: number, currencyType?: string) => Promise<any>;
  purchasePack: (packId: number, currencyType?: string) => Promise<any>;
  purchaseDonateCoins: (donateCoinsPackId: number) => Promise<any>;
  confirmTelegramPayment: (telegramPaymentChargeId: string, donateCoinsPackId: number, payload: any) => Promise<any>;
  getItemDetails: (itemId: number) => Promise<any>;
  getShopStatus: () => Promise<any>;
  adminRefreshShopItems: () => Promise<any>;
  addItemToShop: (itemData: any) => Promise<any>;
};

/**
 * User Item Service
 */
export const userItemService: {
  getUserInventory: (filters?: any) => Promise<any[]>;
  getUserInventoryByUser: (userId: number, filters?: any) => Promise<any[]>;
  getUserItemById: (userItemId: number, userId?: number) => Promise<any>;
  toggleEquipItem: (userItemId: number, equip: boolean) => Promise<any>;
  getUserEquippedItems: (userId: number) => Promise<any[]>;
  discardItem: (userItemId: number, quantity: number) => Promise<any>;
  transferItem: (userItemId: number, receiverId: number, quantity: number) => Promise<any>;
};

/**
 * News Service
 */
export const newsService: {
  getAllNews: (limit?: number, offset?: number, brandId?: number) => Promise<any[]>;
  getNewsById: (newsId: number) => Promise<any>;
  createNews: (newsData: any) => Promise<any>;
  updateNews: (newsId: number, newsData: any) => Promise<any>;
  deleteNews: (newsId: number) => Promise<void>;
  toggleLikeNews: (newsId: number) => Promise<any>;
  checkUserLike: (newsId: number) => Promise<any>;
  incrementViews: (newsId: number) => Promise<any>;
  getComments: (newsId: number) => Promise<any[]>;
  addComment: (newsId: number, content: string, parentId?: number) => Promise<any>;
  updateComment: (commentId: number, content: string) => Promise<any>;
  deleteComment: (commentId: number) => Promise<void>;
};

/**
 * Game Service
 */
export const gameService: {
  getAvailableGames: () => Promise<any[]>;
  startClickerGame: () => Promise<any>;
  registerClick: (gameId: number) => Promise<any>;
  finishClickerGame: (gameId: number) => Promise<any>;
  startBrandGame: (brandId: number, gameType: string) => Promise<any>;
  performBrandGameAction: (gameId: number, actionType: string, actionValue: any) => Promise<any>;
  getUserGames: (status?: string) => Promise<any[]>;
  getUserGameStats: () => Promise<any>;
};

/**
 * Trade Service
 */
export const tradeService: {
  getUserTrades: () => Promise<any[]>;
  getTradeById: (tradeId: number) => Promise<any>;
  createTrade: (tradeData: any) => Promise<any>;
  acceptTrade: (tradeId: number) => Promise<any>;
  rejectTrade: (tradeId: number) => Promise<any>;
  cancelTrade: (tradeId: number) => Promise<any>;
  getSentTrades: () => Promise<any[]>;
  getReceivedTrades: () => Promise<any[]>;
};

/**
 * User Service
 */
export const userService: {
  searchUsers: (searchTerm: string) => Promise<any[]>;
  claimReward: (language: string) => Promise<any>;
  checkRewardStatus: () => Promise<any>;
  updateTradeStatus: (canReceiveTrades: boolean) => Promise<any>;
  getTradeStatus: () => Promise<any>;
};

/**
 * Admin Service
 */
export const adminService: {
  getAllItems: (page?: number, limit?: number, search?: string) => Promise<any>;
  getItemById: (itemId: number) => Promise<any>;
  createItem: (itemData: any) => Promise<any>;
  giveItemToUser: (itemId: number, username: string, quantity?: number) => Promise<any>;
  updateItem: (itemId: number, itemData: any) => Promise<any>;
  deleteItem: (itemId: number) => Promise<void>;
  getNewsForModeration: () => Promise<any[]>;
  getNewsNoApproveById: (id: number) => Promise<any>;
  getAllApprovedNews: () => Promise<any[]>;
  updateNewsNoApprove: (id: number, newsData: any) => Promise<any>;
  approveNews: (id: number, category: string) => Promise<any>;
  rejectNews: (id: number, rejectionReason: string) => Promise<any>;
  createNews: (newsData: any) => Promise<any>;
  updateNews: (newsId: number, newsData: any) => Promise<any>;
  deleteNews: (newsId: number) => Promise<void>;
  getAllUsers: (page?: number, limit?: number, search?: string) => Promise<any>;
  changeUserRole: (userId: number, role: string) => Promise<any>;
  banUser: (userId: number, reason: string, duration: number) => Promise<any>;
  unbanUser: (userId: number) => Promise<any>;
  deleteUser: (userId: number) => Promise<void>;
  getUserStats: () => Promise<any>;
};

/**
 * Telegram Stars Service
 */
export const telegramStarsService: {
  getPackages: () => Promise<any[]>;
  createInvoice: (packageType: string) => Promise<any>;
  checkPaymentStatus: (paymentId: string) => Promise<any>;
};

/**
 * Preload Service
 */
export const preloadService: {
  modelCache: Record<string, any>;
  babylonObjects: Record<string, any>;
  setContextCallbacks: (addModel: Function, setAvatarData: Function) => void;
  getAvailableModels: () => Promise<any>;
  preloadModels: (modelsList?: any[], onProgress?: Function, onComplete?: Function) => Promise<any>;
  getModel: (modelPath: string) => any;
  clearCache: () => void;
  saveLoadingState: (loadingData: any) => Promise<boolean>;
  getLoadingState: () => Promise<any>;
};

/**
 * Combined API export
 */
export const api: {
  authService: typeof authService;
  brandService: typeof brandService;
  shopService: typeof shopService;
  userItemService: typeof userItemService;
  newsService: typeof newsService;
  gameService: typeof gameService;
  tradeService: typeof tradeService;
  userService: typeof userService;
  adminService: typeof adminService;
  telegramStarsService: typeof telegramStarsService;
};

export default api;

