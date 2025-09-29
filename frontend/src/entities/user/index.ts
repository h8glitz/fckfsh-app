export { 
  type User,
  type UserProfile,
  type UserStats,
  type CreateUserDto,
  type UpdateUserDto,
  UserRole,
  UserStatus
} from './model/types';

export { userModel } from './model/user';

// UI компоненты
export { BanScreen } from './ui/BanScreen';
export { UserAvatar } from './ui/UserAvatar';
export { UserBalanceComponent as UserBalance } from './ui/UserBalance';