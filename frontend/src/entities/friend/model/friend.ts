import { 
  Friend, 
  FriendRequest, 
  FriendRequestStatus, 
  FriendOnlineStatus,
  FriendshipStatus,
  FriendActivity,
  FriendSuggestion 
} from './types';

class FriendModel {
  private friends: Map<number, Friend> = new Map();
  private friendRequests: Map<number, FriendRequest> = new Map();
  private friendActivities: Map<number, FriendActivity[]> = new Map();
  private friendSuggestions: FriendSuggestion[] = [];

  // Инициализация друзей
  initFriends(friends: Friend[]): void {
    friends.forEach(friend => {
      this.friends.set(friend.friendId, friend);
    });
  }

  // Инициализация заявок
  initFriendRequests(requests: FriendRequest[]): void {
    requests.forEach(request => {
      this.friendRequests.set(request.id, request);
    });
  }

  // Получить друга по ID
  getFriend(friendId: number): Friend | undefined {
    return this.friends.get(friendId);
  }

  // Получить всех друзей
  getAllFriends(): Friend[] {
    return Array.from(this.friends.values());
  }

  // Получить друзей онлайн
  getOnlineFriends(): Friend[] {
    return this.getAllFriends().filter(
      friend => friend.onlineStatus === FriendOnlineStatus.ONLINE
    );
  }

  // Получить заявку по ID
  getFriendRequest(requestId: number): FriendRequest | undefined {
    return this.friendRequests.get(requestId);
  }

  // Получить все заявки
  getAllFriendRequests(): FriendRequest[] {
    return Array.from(this.friendRequests.values());
  }

  // Получить входящие заявки
  getIncomingRequests(userId: number): FriendRequest[] {
    return this.getAllFriendRequests().filter(
      request => request.toUserId === userId && 
                 request.status === FriendRequestStatus.PENDING
    );
  }

  // Получить исходящие заявки
  getOutgoingRequests(userId: number): FriendRequest[] {
    return this.getAllFriendRequests().filter(
      request => request.fromUserId === userId && 
                 request.status === FriendRequestStatus.PENDING
    );
  }

  // Добавить друга
  addFriend(friend: Friend): void {
    this.friends.set(friend.friendId, friend);
  }

  // Удалить друга
  removeFriend(friendId: number): void {
    this.friends.delete(friendId);
  }

  // Добавить заявку
  addFriendRequest(request: FriendRequest): void {
    this.friendRequests.set(request.id, request);
  }

  // Обновить статус заявки
  updateRequestStatus(requestId: number, status: FriendRequestStatus): void {
    const request = this.friendRequests.get(requestId);
    if (request) {
      request.status = status;
      request.respondedAt = new Date().toISOString();
    }
  }

  // Проверить статус дружбы
  checkFriendshipStatus(userId: number, targetUserId: number): FriendshipStatus {
    const isFriend = Array.from(this.friends.values()).some(
      friend => friend.userId === userId && friend.friendId === targetUserId
    );

    const pendingRequest = Array.from(this.friendRequests.values()).find(
      request => 
        request.status === FriendRequestStatus.PENDING &&
        ((request.fromUserId === userId && request.toUserId === targetUserId) ||
         (request.fromUserId === targetUserId && request.toUserId === userId))
    );

    return {
      isFriend,
      isPending: !!pendingRequest,
      isBlocked: false, // TODO: Implement blocking functionality
      requestId: pendingRequest?.id,
      requestDirection: pendingRequest
        ? pendingRequest.fromUserId === userId ? 'sent' : 'received'
        : undefined
    };
  }

  // Обновить статус онлайн
  updateOnlineStatus(friendId: number, status: FriendOnlineStatus): void {
    const friend = this.friends.get(friendId);
    if (friend) {
      friend.onlineStatus = status;
      if (status === FriendOnlineStatus.OFFLINE) {
        friend.lastOnline = new Date().toISOString();
      }
    }
  }

  // Добавить активность друга
  addFriendActivity(activity: FriendActivity): void {
    const activities = this.friendActivities.get(activity.friendId) || [];
    activities.push(activity);
    // Ограничиваем количество активностей
    if (activities.length > 50) {
      activities.shift();
    }
    this.friendActivities.set(activity.friendId, activities);
  }

  // Получить активности друга
  getFriendActivities(friendId: number): FriendActivity[] {
    return this.friendActivities.get(friendId) || [];
  }

  // Получить последние активности всех друзей
  getRecentActivities(limit: number = 20): FriendActivity[] {
    const allActivities: FriendActivity[] = [];
    
    this.friendActivities.forEach(activities => {
      allActivities.push(...activities);
    });

    return allActivities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  // Установить рекомендации друзей
  setFriendSuggestions(suggestions: FriendSuggestion[]): void {
    this.friendSuggestions = suggestions;
  }

  // Получить рекомендации друзей
  getFriendSuggestions(): FriendSuggestion[] {
    return this.friendSuggestions;
  }

  // Поиск друзей
  searchFriends(query: string): Friend[] {
    const lowercaseQuery = query.toLowerCase();
    return this.getAllFriends().filter(friend =>
      friend.friendName.toLowerCase().includes(lowercaseQuery) ||
      friend.friendUsername?.toLowerCase().includes(lowercaseQuery)
    );
  }

  // Получить количество друзей онлайн
  getOnlineFriendsCount(): number {
    return this.getOnlineFriends().length;
  }

  // Получить количество ожидающих заявок
  getPendingRequestsCount(userId: number): number {
    return this.getIncomingRequests(userId).length;
  }
}

export const friendModel = new FriendModel();