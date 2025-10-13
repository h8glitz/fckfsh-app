// Brand entity types

export interface Brand {
  id: number;
  name: string;
  description?: string;
  logo?: string;
  creatorId: number;
  createdAt: string;
  updatedAt: string;
  memberCount?: number;
  isActive?: boolean;
  settings?: BrandSettings;
}

export interface BrandSettings {
  primaryColor?: string;
  secondaryColor?: string;
  allowPublicJoin?: boolean;
  requireApproval?: boolean;
}

export interface BrandMember {
  id: number;
  userId: number;
  brandId: number;
  role: BrandRole;
  joinedAt: string;
  user?: {
    id: number;
    username: string;
    avatar?: string;
  };
}

export enum BrandRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MEMBER = 'member',
}

export interface BrandInvite {
  id: number;
  brandId: number;
  code: string;
  maxUses?: number;
  uses: number;
  expiresAt?: string;
  createdBy: number;
  createdAt: string;
}

export interface BrandStats {
  totalMembers: number;
  activeMembers: number;
  totalItems: number;
  totalEvents: number;
  growthRate: number;
}

export interface CreateBrandInput {
  name: string;
  description?: string;
  logo?: File;
  settings?: BrandSettings;
}

export interface UpdateBrandInput {
  name?: string;
  description?: string;
  logo?: File;
  settings?: BrandSettings;
}

export interface JoinBrandInput {
  inviteCode?: string;
  brandId?: number;
}