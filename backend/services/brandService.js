const { 
  Brand, 
  BrandMember, 
  BrandInvite, 
  User, 
  sequelize 
} = require('../modules/database');
const { 
  BRAND_ROLES,
  INVITE_STATUS,
  INVITE_EXPIRATION_TIME,
  ERROR_MESSAGES 
} = require('../modules/shared').constants.brandConstants;
const {
  validateBrandAccess,
  calculateBrandLevel,
  createExpirationDate,
  isInviteExpired,
  deleteLogo
} = require('../utils/brandUtils');

/**
 * Базовые проверки для всех сервисов
 */
class BaseService {
  /**
   * Получение и проверка существования бренда
   */
  static async getBrandOrThrow(brandId) {
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      throw new Error(ERROR_MESSAGES.BRAND_NOT_FOUND);
    }
    return brand;
  }

  /**
   * Получение и проверка приглашения
   */
  static async getInviteOrThrow(inviteId, includeOptions = null) {
    const invite = await BrandInvite.findByPk(inviteId, includeOptions);
    if (!invite) {
      throw new Error(ERROR_MESSAGES.INVITE_NOT_FOUND);
    }
    return invite;
  }

  /**
   * Проверка статуса приглашения
   */
  static validateInviteStatus(invite, userId = null) {
    if (userId && invite.userId !== userId) {
      throw new Error(ERROR_MESSAGES.INVITE_WRONG_USER);
    }
    
    if (invite.status !== INVITE_STATUS.PENDING) {
      throw new Error(ERROR_MESSAGES.INVITE_ALREADY_PROCESSED);
    }
    
    if (isInviteExpired(invite.expiresAt)) {
      invite.update({ status: INVITE_STATUS.EXPIRED });
      throw new Error(ERROR_MESSAGES.INVITE_EXPIRED);
    }
  }
}

/**
 * Сервис для работы с брендами
 */
class BrandService extends BaseService {
  static async createBrand(brandData, userId, logo) {
    const { name, description } = brandData;
    
    const existingBrand = await Brand.findOne({ where: { name } });
    if (existingBrand) {
      throw new Error(ERROR_MESSAGES.BRAND_NAME_EXISTS);
    }

    const transaction = await sequelize.transaction();
    
    try {
      const brand = await Brand.create({
        name, description, logo, creatorId: userId,
        reputation: 0, profitability: 0, innovation: 0
      }, { transaction });

      await BrandMember.create({
        userId, brandId: brand.id, role: BRAND_ROLES.LEADER, joinedAt: new Date()
      }, { transaction });

      await transaction.commit();
      return brand;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getAllBrands() {
    return await Brand.findAll({
      include: [{ model: User, attributes: ['id', 'username', 'avatar'], through: { attributes: [] } }]
    });
  }

  static async getBrandById(brandId) {
    return await Brand.findByPk(brandId, {
      include: [{ model: BrandMember, include: [{ model: User, attributes: ['id', 'username', 'avatar'] }] }]
    });
  }

  static async updateBrand(brandId, updateData, userId) {
    const brand = await this.getBrandOrThrow(brandId);
    
    const member = await validateBrandAccess(userId, brandId);
    if (!member) {
      throw new Error(ERROR_MESSAGES.BRAND_UPDATE_ACCESS_DENIED);
    }

    await brand.update(updateData);
    return brand;
  }

  static async deleteBrand(brandId, userId) {
    const brand = await this.getBrandOrThrow(brandId);

    if (brand.creatorId !== userId) {
      throw new Error(ERROR_MESSAGES.BRAND_DELETE_ACCESS_DENIED);
    }

    const transaction = await sequelize.transaction();
    
    try {
      deleteLogo(brand.logo);
      await Promise.all([
        BrandMember.destroy({ where: { brandId }, transaction }),
        BrandInvite.destroy({ where: { brandId }, transaction })
      ]);
      
      await brand.destroy({ transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async getUserBrands(userId) {
    return await BrandMember.findAll({
      where: { userId },
      include: [{ model: Brand, attributes: ['id', 'name', 'description', 'logo', 'creatorId', 'membersCount', 'level'] }]
    });
  }

  static async improveBrandStat(brandId, statType, amount, userId) {
    const brand = await this.getBrandOrThrow(brandId);

    const member = await validateBrandAccess(userId, brandId);
    if (!member) {
      throw new Error(ERROR_MESSAGES.STAT_IMPROVEMENT_ACCESS_DENIED);
    }

    const updateData = { [statType]: brand[statType] + amount };
    const { newLevel, experience } = calculateBrandLevel(
      brand.reputation, brand.profitability, brand.innovation, brand.experience, amount
    );
    
    updateData.level = newLevel;
    updateData.experience = experience;

    await brand.update(updateData);
    return brand;
  }

  static async getBrandStats(brandId) {
    const brand = await this.getBrandOrThrow(brandId);
    
    // Вычисляем реальное количество участников из базы данных
    const totalMembers = await BrandMember.count({
      where: { brandId: brand.id }
    });
    
    return {
      reputation: brand.reputation, 
      profitability: brand.profitability, 
      innovation: brand.innovation,
      level: brand.level, 
      experience: brand.experience, 
      totalMembers
    };
  }
}

/**
 * Сервис для работы с участниками бренда
 */
class BrandMemberService extends BaseService {
  static async changeMemberRole(memberId, newRole, userId) {
    const member = await BrandMember.findByPk(memberId, { include: [{ model: Brand }] });
    if (!member) {
      throw new Error(ERROR_MESSAGES.MEMBER_NOT_FOUND);
    }

    const requester = await validateBrandAccess(userId, member.brandId);
    if (!requester) {
      throw new Error(ERROR_MESSAGES.MEMBER_ROLE_CHANGE_DENIED);
    }

    if (member.role === BRAND_ROLES.LEADER && userId !== member.userId) {
      throw new Error(ERROR_MESSAGES.MEMBER_CANNOT_CHANGE_LEADER_ROLE);
    }

    await member.update({ role: newRole });
    return member;
  }

  static async removeMember(memberId, userId) {
    const member = await BrandMember.findByPk(memberId, {
      include: [
        { model: Brand, attributes: ['id', 'creatorId'] },
        { model: User, attributes: ['id', 'username'] }
      ]
    });

    if (!member) {
      throw new Error(ERROR_MESSAGES.MEMBER_NOT_FOUND);
    }

    const requesterMember = await validateBrandAccess(userId, member.brandId);
    if (!requesterMember) {
      throw new Error(ERROR_MESSAGES.MEMBER_REMOVE_ACCESS_DENIED);
    }

    if (member.Brand.creatorId === member.userId) {
      throw new Error(ERROR_MESSAGES.MEMBER_CANNOT_REMOVE_CREATOR);
    }

    await Promise.all([
      Brand.decrement('membersCount', { by: 1, where: { id: member.brandId } }),
      member.destroy()
    ]);

    return {
      id: member.userId,
      username: member.User?.username || 'Пользователь'
    };
  }

  static async leaveBrand(brandId, userId) {
    const member = await BrandMember.findOne({
      where: { userId, brandId },
      include: [{ model: Brand }]
    });

    if (!member) {
      throw new Error(ERROR_MESSAGES.NOT_BRAND_MEMBER);
    }

    if (member.role === BRAND_ROLES.LEADER) {
      throw new Error(ERROR_MESSAGES.LEADER_CANNOT_LEAVE);
    }

    const transaction = await sequelize.transaction();
    
    try {
      await Promise.all([
        member.destroy({ transaction }),
        member.Brand.decrement('membersCount', { by: 1, transaction })
      ]);

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

/**
 * Сервис для работы с приглашениями в бренд
 */
class BrandInviteService extends BaseService {
  static async inviteUser(inviteData, inviterId) {
    const { brandId, userId, role } = inviteData;

    const brand = await this.getBrandOrThrow(brandId);
    
    const inviter = await validateBrandAccess(inviterId, brandId);
    if (!inviter) {
      throw new Error(ERROR_MESSAGES.INVITE_ACCESS_DENIED);
    }

    const [user, existingMember, existingInvite] = await Promise.all([
      User.findByPk(userId),
      BrandMember.findOne({ where: { userId, brandId } }),
      BrandInvite.findOne({ where: { userId, brandId, status: INVITE_STATUS.PENDING } })
    ]);

    if (!user) throw new Error(ERROR_MESSAGES.USER_NOT_FOUND);
    if (existingMember) throw new Error(ERROR_MESSAGES.MEMBER_ALREADY_EXISTS);
    if (existingInvite) throw new Error(ERROR_MESSAGES.INVITE_ALREADY_SENT);

    return await BrandInvite.create({
      brandId, userId, inviterId,
      role: role || BRAND_ROLES.MEMBER,
      status: INVITE_STATUS.PENDING,
      expiresAt: createExpirationDate(INVITE_EXPIRATION_TIME)
    });
  }

  static async acceptInvite(inviteId, userId) {
    const invite = await this.getInviteOrThrow(inviteId, { include: [{ model: Brand }] });
    this.validateInviteStatus(invite, userId);

    const transaction = await sequelize.transaction();
    
    try {
      await Promise.all([
        BrandMember.create({
          userId, brandId: invite.brandId, role: invite.role, joinedAt: new Date()
        }, { transaction }),
        invite.update({ status: INVITE_STATUS.ACCEPTED }, { transaction }),
        invite.Brand.increment('membersCount', { by: 1, transaction })
      ]);

      await transaction.commit();
      return invite.Brand;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  static async rejectInvite(inviteId, userId) {
    const invite = await this.getInviteOrThrow(inviteId);
    this.validateInviteStatus(invite, userId);
    await invite.update({ status: INVITE_STATUS.REJECTED });
  }

  static async approveMemberRequest(inviteId, userId) {
    const invite = await this.getInviteOrThrow(inviteId, { include: [{ model: Brand }] });
    
    if (invite.status !== INVITE_STATUS.PENDING) {
      throw new Error(ERROR_MESSAGES.INVITE_ALREADY_PROCESSED);
    }
    
    const member = await validateBrandAccess(userId, invite.brandId);
    if (!member) {
      throw new Error(ERROR_MESSAGES.ACCESS_DENIED);
    }
    
    return await this._processMemberRequest(invite, INVITE_STATUS.ACCEPTED);
  }

  static async rejectMemberRequest(inviteId, userId) {
    const invite = await this.getInviteOrThrow(inviteId);
    
    if (invite.status !== INVITE_STATUS.PENDING) {
      throw new Error(ERROR_MESSAGES.INVITE_ALREADY_PROCESSED);
    }
    
    const member = await validateBrandAccess(userId, invite.brandId);
    if (!member) {
      throw new Error(ERROR_MESSAGES.ACCESS_DENIED);
    }
    
    await invite.update({ status: INVITE_STATUS.REJECTED });
  }

  static async joinBrandRequest(brandId, userId) {
    const [brand, existingMember, existingInvite, brandOwner] = await Promise.all([
      Brand.findByPk(brandId),
      BrandMember.findOne({ where: { userId, brandId } }),
      BrandInvite.findOne({ where: { userId, brandId, status: INVITE_STATUS.PENDING } }),
      BrandMember.findOne({ where: { brandId, role: BRAND_ROLES.LEADER } })
    ]);

    if (!brand) throw new Error(ERROR_MESSAGES.BRAND_NOT_FOUND);
    if (existingMember) throw new Error(ERROR_MESSAGES.MEMBER_ALREADY_EXISTS);
    if (existingInvite) throw new Error(ERROR_MESSAGES.REQUEST_ALREADY_SENT);
    if (!brandOwner) throw new Error(ERROR_MESSAGES.NO_BRAND_OWNER);

    return await BrandInvite.create({
      brandId, userId, inviterId: userId,
      status: INVITE_STATUS.PENDING,
      message: 'Заявка на вступление в бренд',
      expiresAt: createExpirationDate(INVITE_EXPIRATION_TIME)
    });
  }

  static async getBrandInvites(brandId, userId) {
    const member = await validateBrandAccess(userId, brandId);
    if (!member) {
      throw new Error(ERROR_MESSAGES.ACCESS_DENIED);
    }

    return await BrandInvite.findAll({
      where: { brandId },
      include: [
        { model: User, as: 'invitedUser', attributes: ['id', 'username', 'avatar', 'level'] },
        { model: User, as: 'inviter', attributes: ['id', 'username'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  static async checkRequestStatus(brandId, userId) {
    const request = await BrandInvite.findOne({
      where: { userId, brandId, status: INVITE_STATUS.PENDING }
    });
    return !!request;
  }

  // Приватный метод для обработки заявок
  static async _processMemberRequest(invite, status) {
    const transaction = await sequelize.transaction();
    
    try {
      if (status === INVITE_STATUS.ACCEPTED) {
        await BrandMember.create({
          userId: invite.userId,
          brandId: invite.brandId,
          role: invite.role || BRAND_ROLES.MEMBER,
          joinedAt: new Date()
        }, { transaction });
        
        await Brand.increment('membersCount', { 
          by: 1, where: { id: invite.brandId }, transaction 
        });
      }
      
      await invite.update({ status }, { transaction });
      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

module.exports = {
  BrandService,
  BrandMemberService,
  BrandInviteService
};