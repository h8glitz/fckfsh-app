/**
 * BrandMemberService - Business logic for brand member management
 * Handles member operations: get, add, remove, update role
 */

const { Brand, BrandMember, User } = require('../../database');
const { BrandErrors, brandUtils } = require('../../shared').utils;
const { 
  MemberNotFoundError,
  InsufficientPermissionsError,
  InvalidRoleError,
  CannotRemoveCreatorError,
  CannotChangeCreatorRoleError
} = BrandErrors;
const { validateBrandAccess } = brandUtils;
const { Op } = require('sequelize');

const VALID_ROLES = ['member', 'дизайнер', 'менеджер', 'креативный директор', 'руководитель', 'admin'];

class BrandMemberService {
  /**
   * Get all members of a brand
   */
  static async getBrandMembers(brandId) {
    const members = await BrandMember.findAll({
      where: { brandId },
      include: [{
        model: User,
        attributes: ['id', 'username', 'avatar', 'level']
      }]
    });

    return members.map(member => ({
      id: member.id,
      userId: member.userId,
      brandId: member.brandId,
      role: member.role,
      joinedAt: member.joinedAt,
      user: member.User ? {
        id: member.User.id,
        username: member.User.username,
        avatar: member.User.avatar,
        level: member.User.level
      } : null
    }));
  }

  /**
   * Change member role
   */
  static async changeMemberRole(memberId, newRole, requesterId) {
    // Validate role
    if (!newRole || !VALID_ROLES.includes(newRole)) {
      throw new InvalidRoleError();
    }

    // Find member
    const member = await BrandMember.findByPk(memberId, {
      include: [{ model: Brand }]
    });

    if (!member) {
      throw new MemberNotFoundError();
    }

    // Check requester permissions
    const requester = await validateBrandAccess(requesterId, member.brandId, ['руководитель', 'admin']);
    if (!requester) {
      throw new InsufficientPermissionsError('У вас нет прав для изменения ролей участников');
    }

    // Cannot change leader role unless you are the leader yourself
    if (member.role === 'руководитель' && requesterId !== member.userId) {
      throw new CannotChangeCreatorRoleError();
    }

    await member.update({ role: newRole });

    return {
      id: member.id,
      userId: member.userId,
      brandId: member.brandId,
      role: member.role
    };
  }

  /**
   * Remove member from brand
   */
  static async removeMember(memberId, requesterId) {
    const member = await BrandMember.findByPk(memberId, {
      include: [
        { model: Brand, attributes: ['id', 'creatorId'] },
        { model: User, attributes: ['id', 'username'] }
      ]
    });

    if (!member) {
      throw new MemberNotFoundError();
    }

    // Check requester permissions
    const requester = await validateBrandAccess(requesterId, member.brandId, ['руководитель', 'admin']);
    if (!requester) {
      throw new InsufficientPermissionsError('У вас нет прав для удаления участника');
    }

    // Cannot remove brand creator
    if (member.Brand.creatorId === member.userId) {
      throw new CannotRemoveCreatorError();
    }

    await member.destroy();

    return {
      id: member.userId,
      username: member.User?.username || 'Пользователь'
    };
  }

  /**
   * Check if user has access to brand with required roles
   */
  static async checkAccess(userId, brandId, requiredRoles = ['руководитель', 'admin']) {
    return await validateBrandAccess(userId, brandId, requiredRoles);
  }
}

module.exports = BrandMemberService;

