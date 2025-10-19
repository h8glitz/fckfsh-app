// Base HTTP client
export * from './base';

// API modules
export * from './auth';
export * from './user';
export * from './brand';
export * from './item';
export * from './userItem';
export * from './userService';
export * from './admin';
export * from './news';
export * from './preload';
export * from './file';

// Legacy compatibility - will be removed after full migration
export { authApi as authService } from './auth';
export { userApi as userService } from './user';
export { userItemApi as userItemService } from './userItem';
export { adminApi as adminService } from './admin';
export { newsApi as newsService } from './news';
export { preloadApi as preloadService } from './preload';
