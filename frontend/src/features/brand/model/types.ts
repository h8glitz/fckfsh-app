/**
 * Brand Feature Types
 * 
 * Based on data-model.md Brand entity
 */

export enum BrandRole {
  LEADER = 'руководитель',
  CREATIVE_DIRECTOR = 'креативный директор',
  DESIGNER = 'дизайнер',
  MANAGER = 'менеджер',
  ADMIN = 'admin',
  MEMBER = 'member',
}

export enum InviteStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

export interface Brand {
  id: number;
  name: string;
  description: string;
  logo: string;
  creatorId: number;
  membersCount: number;
  maxMembers?: number;
  // Характеристики бренда
  reputation: number;
  profitability: number;
  innovation: number;
  level: number;
  experience: number;
  // Дополнительная информация
  rating?: number;
  coins?: number;
  createdAt: string;
  updatedAt: string;
}

export interface BrandMember {
  id: number;
  userId: number;
  brandId: number;
  role: BrandRole;
  joinedAt: string;
  contribution: number; // Points contributed to brand
  user?: {
    id: number;
    username: string;
    avatar?: string;
    level?: number;
  };
}

export interface BrandInvite {
  id: number;
  brandId: number;
  userId: number; // Invited user
  inviterId: number; // User who sent invite
  status: InviteStatus;
  message?: string;
  createdAt: string;
  expiresAt?: string;
  brand?: Brand;
  inviter?: {
    id: number;
    username: string;
    avatar?: string;
  };
  invitedUser?: {
    id: number;
    username: string;
    avatar?: string;
  };
}

export interface CreateBrandData {
  name: string;
  description: string;
  logo?: File;
}

export interface UpdateBrandData {
  name?: string;
  description?: string;
  logo?: File;
}

export interface BrandStats {
  totalMembers: number;
  activeMembers: number;
  totalEvents: number;
  totalEarnings: number;
  rating: number;
}

