/**
 * BrandInviteService - Business logic for brand invitations and join requests
 * Handles invite operations: send, accept, reject, get invites
 */

const { Brand, BrandMember, BrandInvite, User, sequelize } = require('../../database');
const { BrandErrors, brandUtils } = require('../../shared').utils;
const { 
  BrandNotFoundError,
  InviteNotFoundError,
  InviteAlreadyExistsError,
  InviteAlreadyProcessedError,
  InviteExpiredError,
  MemberAlreadyExistsError,
  InsufficientPermissionsError
} = BrandErrors;
const { validateBrandAccess, createBrandResponse } = brandUtils;

class BrandInviteService {
  /**
   * Send invite to user (admin invites user)
   */
  static async inviteUser(brandId, userId, inviterId, role = 'member') {
    const brand = await Brand.findByPk(brandId, {
      include: [
        {
          association: 'logoFile',
          required: false
        }
      ]
    });
    if (!brand) {
      throw new BrandNotFoundError();
    }

    // Check inviter permissions
    const inviter = await validateBrandAccess(inviterId, brandId, ['руководитель', 'admin']);
    if (!inviter) {
      throw new InsufficientPermissionsError('У вас нет прав для отправки приглашений');
    }

    // Check if user exists
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('Пользователь не найден');
    }

    // Check if already a member
    const existingMember = await BrandMember.findOne({ where: { userId, brandId } });
    if (existingMember) {
      throw new MemberAlreadyExistsError();
    }

    // Check if invite already exists
    const existingInvite = await BrandInvite.findOne({ 
      where: { userId, brandId, status: 'pending' } 
    });
    if (existingInvite) {
      throw new InviteAlreadyExistsError('Приглашение уже отправлено пользователю');
    }

    const invite = await BrandInvite.create({
      brandId,
      userId,
      inviterId,
      role,
      status: 'pending',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    return invite;
  }

  /**
   * Accept invite (user accepts admin's invitation)
   */
  static async acceptInvite(inviteId, userId) {
    const invite = await BrandInvite.findByPk(inviteId, { 
      include: [{ 
        model: Brand,
        include: [
          {
            association: 'logoFile',
            required: false
          }
        ]
      }] 
    });

    if (!invite) {
      throw new InviteNotFoundError();
    }

    if (invite.userId !== userId) {
      throw new InsufficientPermissionsError('Это приглашение адресовано другому пользователю');
    }

    if (invite.status !== 'pending') {
      throw new InviteAlreadyProcessedError();
    }

    if (new Date() > invite.expiresAt) {
      await invite.update({ status: 'expired' });
      throw new InviteExpiredError();
    }

    // Check if user is already a member of ANY brand
    const existingMembership = await BrandMember.findOne({ 
      where: { userId } 
    });
    if (existingMembership) {
      // Update invite status to cancelled
      await invite.update({ status: 'cancelled' });
      throw new MemberAlreadyExistsError('Вы уже состоите в другом бренде');
    }

    const t = await sequelize.transaction();
    try {
      await Promise.all([
        BrandMember.create({
          userId,
          brandId: invite.brandId,
          role: invite.role,
          joinedAt: new Date()
        }, { transaction: t }),
        invite.update({ status: 'accepted' }, { transaction: t }),
        // Cancel all other pending invites for this user
        BrandInvite.update(
          { status: 'cancelled' },
          { 
            where: { 
              userId, 
              status: 'pending',
              id: { [require('sequelize').Op.ne]: invite.id } // exclude current invite
            },
            transaction: t 
          }
        )
      ]);

      await t.commit();
      return await createBrandResponse(invite.Brand);
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * Reject invite (user rejects admin's invitation)
   */
  static async rejectInvite(inviteId, userId) {
    const invite = await BrandInvite.findByPk(inviteId);
    
    if (!invite) {
      throw new InviteNotFoundError();
    }

    if (invite.userId !== userId) {
      throw new InsufficientPermissionsError('Это приглашение адресовано другому пользователю');
    }

    if (invite.status !== 'pending') {
      throw new InviteAlreadyProcessedError();
    }

    await invite.update({ status: 'rejected' });
  }

  /**
   * Send join request (user requests to join brand)
   */
  static async joinBrandRequest(brandId, userId) {
    const brand = await Brand.findByPk(brandId, {
      include: [
        {
          association: 'logoFile',
          required: false
        }
      ]
    });
    if (!brand) {
      throw new BrandNotFoundError();
    }

    // Check if already a member
    const existingMember = await BrandMember.findOne({ where: { userId, brandId } });
    if (existingMember) {
      throw new MemberAlreadyExistsError('Вы уже являетесь участником этого бренда');
    }

    // Check if request already exists
    const existingInvite = await BrandInvite.findOne({ 
      where: { userId, brandId, status: 'pending' } 
    });
    if (existingInvite) {
      throw new InviteAlreadyExistsError('Заявка уже отправлена');
    }

    // Check if brand has a leader
    const brandOwner = await BrandMember.findOne({ 
      where: { brandId, role: 'руководитель' } 
    });
    if (!brandOwner) {
      throw new Error('У бренда нет владельца');
    }

    const invite = await BrandInvite.create({
      brandId,
      userId,
      inviterId: userId, // User invites themselves
      status: 'pending',
      message: 'Заявка на вступление в бренд',
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    });

    return invite;
  }

  /**
   * Approve member request (admin approves user's join request)
   */
  static async approveMemberRequest(inviteId, approverId) {
    const invite = await BrandInvite.findByPk(inviteId, {
      include: [{ 
        model: Brand,
        include: [
          {
            association: 'logoFile',
            required: false
          }
        ]
      }]
    });

    if (!invite) {
      throw new InviteNotFoundError('Заявка не найдена');
    }

    if (invite.status !== 'pending') {
      throw new InviteAlreadyProcessedError('Заявка уже обработана');
    }

    // Check approver permissions
    const member = await validateBrandAccess(approverId, invite.brandId, ['руководитель', 'admin']);
    if (!member) {
      throw new InsufficientPermissionsError('У вас нет прав для одобрения заявок');
    }

    // Check if user is already a member of ANY brand
    const existingMembership = await BrandMember.findOne({ 
      where: { userId: invite.userId } 
    });
    if (existingMembership) {
      // Update invite status to cancelled
      await invite.update({ status: 'cancelled' });
      throw new MemberAlreadyExistsError('Пользователь уже состоит в другом бренде');
    }

    const t = await sequelize.transaction();
    try {
      await BrandMember.create({
        userId: invite.userId,
        brandId: invite.brandId,
        role: invite.role || 'member',
        joinedAt: new Date()
      }, { transaction: t });

      await invite.update({ status: 'accepted' }, { transaction: t });
      
      // Cancel all other pending invites for this user
      await BrandInvite.update(
        { status: 'cancelled' },
        { 
          where: { 
            userId: invite.userId, 
            status: 'pending',
            id: { [require('sequelize').Op.ne]: invite.id } // exclude current invite
          },
          transaction: t 
        }
      );

      await t.commit();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * Reject member request (admin rejects user's join request)
   */
  static async rejectMemberRequest(inviteId, rejecterId) {
    const invite = await BrandInvite.findByPk(inviteId, {
      include: [{ 
        model: Brand,
        include: [
          {
            association: 'logoFile',
            required: false
          }
        ]
      }]
    });

    if (!invite) {
      throw new InviteNotFoundError('Заявка не найдена');
    }

    if (invite.status !== 'pending') {
      throw new InviteAlreadyProcessedError('Заявка уже обработана');
    }

    // Check rejecter permissions
    const member = await validateBrandAccess(rejecterId, invite.brandId, ['руководитель', 'admin']);
    if (!member) {
      throw new InsufficientPermissionsError('У вас нет прав для отклонения заявок');
    }

    await invite.update({ status: 'rejected' });
  }

  /**
   * Get all invites for a brand
   */
  static async getBrandInvites(brandId, userId) {
    // Check permissions
    const member = await validateBrandAccess(userId, brandId, ['руководитель', 'admin']);
    if (!member) {
      throw new InsufficientPermissionsError('У вас нет прав для просмотра заявок');
    }

    const invites = await BrandInvite.findAll({
      where: { brandId },
      include: [
        {
          model: User,
          as: 'invitedUser',
          attributes: ['id', 'username', 'avatar', 'level']
        },
        {
          model: User,
          as: 'inviter',
          attributes: ['id', 'username']
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    return invites.map(invite => ({
      id: invite.id,
      status: invite.status,
      message: invite.message,
      createdAt: invite.createdAt,
      expiresAt: invite.expiresAt,
      user: invite.invitedUser,
      inviter: invite.inviter
    }));
  }

  /**
   * Check if user has active join request for brand
   */
  static async checkRequestStatus(userId, brandId) {
    const request = await BrandInvite.findOne({
      where: { userId, brandId, status: 'pending' }
    });

    return { hasActiveRequest: !!request };
  }
}

module.exports = BrandInviteService;

