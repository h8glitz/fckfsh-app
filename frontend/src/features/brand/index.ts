/**
 * Brand Feature - Public API
 *
 * FSD barrel export for brand feature
 */

// UI Components
export { BrandCard } from './ui/BrandCard';
export { BrandListCard } from './ui/BrandListCard';
export { BrandSelectionPage } from './ui/BrandSelectionPage';
export { BrandListPage } from './ui/BrandListPage';
export { BrandSearchPage } from './ui/BrandSearchPage';
export { MyBrandsPage } from './ui/MyBrandsPage';
export { CreateBrandPage } from './ui/CreateBrandPage';
export { BrandPage } from './ui/BrandPage';
export { BrandMemberList } from './ui/BrandMemberList';
export { InviteModal } from './ui/InviteModal';
export { MemberRequestPage } from './ui/MemberRequestPage';
export { BrandSelectedPage } from './ui/BrandSelectedPage';
export { ErrorModal } from './ui/ErrorModal';
export { BrandFooter } from './ui/BrandFooter';
export { MiniGamesPage } from './ui/MiniGamesPage';
export { AddNewsPage } from './ui/AddNewsPage';
export { BrandSettingsPage } from './ui/BrandSettingsPage';

// Model - Hooks
export { useBrand } from './model/useBrand';
export { useBrandMembers } from './model/useBrandMembers';
export { useBrandInvites } from './model/useBrandInvites';

// Model - Types
export type {
  Brand,
  BrandMember,
  BrandInvite,
  CreateBrandData,
  UpdateBrandData,
  BrandStats,
} from './model/types';
export { BrandRole, InviteStatus } from './model/types';

// API
export { brandApi } from './api/brandApi';
