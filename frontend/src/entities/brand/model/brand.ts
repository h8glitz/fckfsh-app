// Brand entity model
import { Brand, BrandMember, BrandRole } from './types';

export const brandModel = {
  // Получить отображаемое имя бренда
  getDisplayName(brand: Brand): string {
    return brand.name || 'Unnamed Brand';
  },

  // Проверить, является ли пользователь владельцем бренда
  isOwner(brand: Brand, userId: number): boolean {
    return brand.creatorId === userId;
  },

  // Проверить, является ли пользователь членом бренда
  isMember(members: BrandMember[], userId: number): boolean {
    return members.some(member => member.userId === userId);
  },

  // Получить роль пользователя в бренде
  getUserRole(members: BrandMember[], userId: number): BrandRole | null {
    const member = members.find(m => m.userId === userId);
    return member ? member.role : null;
  },

  // Проверить, может ли пользователь управлять брендом
  canManage(brand: Brand, members: BrandMember[], userId: number): boolean {
    if (this.isOwner(brand, userId)) return true;
    
    const role = this.getUserRole(members, userId);
    return role === BrandRole.ADMIN || role === BrandRole.OWNER;
  },

  // Получить URL логотипа бренда
  getLogoUrl(brand: Brand): string {
    if (brand.logo) {
      return brand.logo.startsWith('http') 
        ? brand.logo 
        : `/uploads/logos/${brand.logo}`;
    }
    return '/default-brand-logo.png';
  },

  // Форматировать дату создания
  getFormattedDate(brand: Brand): string {
    const date = new Date(brand.createdAt);
    return date.toLocaleDateString();
  },

  // Получить статус активности
  getStatusText(brand: Brand): string {
    return brand.isActive ? 'Активен' : 'Неактивен';
  },

  // Проверить, можно ли присоединиться к бренду
  canJoin(brand: Brand, isAuthenticated: boolean): boolean {
    return isAuthenticated && (brand.isActive ?? false) && brand.settings?.allowPublicJoin === true;
  },

  // Получить количество участников
  getMemberCountText(brand: Brand): string {
    const count = brand.memberCount || 0;
    if (count === 0) return 'Нет участников';
    if (count === 1) return '1 участник';
    if (count < 5) return `${count} участника`;
    return `${count} участников`;
  }
};

// Утилиты для работы с ролями
export const roleUtils = {
  getRoleDisplayName(role: BrandRole): string {
    const roleNames: Record<BrandRole, string> = {
      [BrandRole.OWNER]: 'Владелец',
      [BrandRole.ADMIN]: 'Администратор',
      [BrandRole.MEMBER]: 'Участник',
    };
    return roleNames[role] || role;
  },

  getRoleColor(role: BrandRole): string {
    const roleColors: Record<BrandRole, string> = {
      [BrandRole.OWNER]: '#FFD700',
      [BrandRole.ADMIN]: '#FF6B6B',
      [BrandRole.MEMBER]: '#4ECDC4',
    };
    return roleColors[role] || '#666666';
  },

  canInviteMembers(role: BrandRole): boolean {
    return role === BrandRole.OWNER || role === BrandRole.ADMIN;
  },

  canRemoveMembers(role: BrandRole): boolean {
    return role === BrandRole.OWNER || role === BrandRole.ADMIN;
  },

  canEditBrand(role: BrandRole): boolean {
    return role === BrandRole.OWNER || role === BrandRole.ADMIN;
  }
};