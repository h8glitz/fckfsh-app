export {
  type Friend,
  type FriendRequest,
  type FriendshipStatus,
  FriendRequestStatus,
  FriendOnlineStatus
} from './model/types';

export { friendModel } from './model/friend';

// UI компоненты
export { FriendCard } from './ui/FriendCard';
export { FriendRequestCard } from './ui/FriendRequestCard';
export { FriendStatusBadge } from './ui/FriendStatusBadge';