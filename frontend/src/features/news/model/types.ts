/**
 * News Feature Types
 * Based on News API contract specification
 */

export interface News {
  id: number;
  title: string;
  content: string;
  image: string | null;
  imageUrl?: string | null; // Presigned S3 URL from backend
  category?: string;
  source?: string;
  sourceUrl?: string;
  views: number;
  likes: number;
  commentsCount?: number;
  publicationDate?: string;
  createdBy?: number | null;
  brandId?: number | null;
  brand?: {
    id: number;
    name: string;
    logo?: string;
    logoUrl?: string;
  };
  liked?: boolean; // Legacy field from old API
}

export interface NewsDetailed extends News {
  comments?: NewsComment[];
  isLikedByUser?: boolean;
  liked?: boolean; // Legacy field from old API
}

export interface NewsComment {
  id: number;
  newsId: number;
  userId: number;
  content: string;
  parentId: number | null;
  createdAt: string;
  user?: {
    id: number;
    username: string;
    avatar: string;
  };
  User?: {
    id: number;
    username: string;
    avatar: string;
  };
  replies?: NewsComment[];
}

export interface NewsFilters {
  category?: string;
  search?: string;
  brandId?: number;
  limit?: number;
  offset?: number;
}

export enum NewsModerationStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
}

export interface NewsNoApprove {
  id: number;
  title: string;
  content: string;
  image: string | null;
  source: string;
  sourceUrl: string;
  category: string;
  status: 'pending' | 'rejected';
  importanceLevel: number;
  moderationNote: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface LikeResponse {
  message: string;
  likes: number;
}

export interface CommentPostRequest {
  content: string;
  parentId?: number | null;
}
