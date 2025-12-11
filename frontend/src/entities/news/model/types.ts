// News entity types

export interface News {
  id: number;
  title: string;
  content: string;
  image?: string;
  imageUrl?: string; // Presigned S3 URL from backend
  authorId: number;
  author?: NewsAuthor;
  brandId?: number;
  brand?: {
    id: number;
    name: string;
    logo?: string;
    logoUrl?: string;
  };
  source?: 'brand' | 'telegram'; // Source type for mixed feed
  createdAt: string;
  updatedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  isApproved: boolean;
  isPublished: boolean;
  tags?: string[];
}

export interface NewsAuthor {
  id: number;
  username: string;
  avatar?: string;
  isVerified?: boolean;
}

export interface NewsComment {
  id: number;
  newsId: number;
  userId: number;
  user?: {
    id: number;
    username: string;
    avatar?: string;
  };
  content: string;
  createdAt: string;
  updatedAt: string;
  likeCount: number;
  isLiked?: boolean;
}

export interface NewsLike {
  id: number;
  newsId: number;
  userId: number;
  createdAt: string;
}

export interface NewsView {
  id: number;
  newsId: number;
  userId: number;
  createdAt: string;
}

export interface CreateNewsInput {
  title: string;
  content: string;
  image?: File;
  brandId?: number;
  tags?: string[];
}

export interface UpdateNewsInput {
  title?: string;
  content?: string;
  image?: File;
  tags?: string[];
  isPublished?: boolean;
}

export interface NewsFilters {
  brandId?: number;
  authorId?: number;
  isApproved?: boolean;
  isPublished?: boolean;
  search?: string;
  tags?: string[];
  dateFrom?: string;
  dateTo?: string;
}

export enum NewsSortOption {
  NEWEST = 'newest',
  OLDEST = 'oldest',
  POPULAR = 'popular',
  MOST_VIEWED = 'most_viewed',
  MOST_LIKED = 'most_liked',
  MOST_COMMENTED = 'most_commented',
}
