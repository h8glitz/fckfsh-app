/**
 * BrandService - Business logic for brand CRUD operations
 * Handles all brand-related business logic separated from HTTP layer
 */

const { Brand, BrandMember, BrandInvite, User, sequelize } = require('../../database');
const { BrandErrors, brandUtils } = require('../../shared').utils;
const logger = require('../../../config/winston').createModuleLogger({ module: 'brand' });
const {
  BrandNotFoundError,
  BrandAlreadyExistsError,
  InsufficientPermissionsError,
  ValidationError,
} = BrandErrors;
const { createBrandResponse, handleFileUpload, deleteLogo, calculateBrandLevel } = brandUtils;

class BrandService {
  /**
   * Get all brands
   */
  static async getAllBrands() {
    const brands = await Brand.findAll({
      include: [
        {
          association: 'logoFile',
          required: false,
        },
      ],
    });
    return await Promise.all(brands.map((brand) => createBrandResponse(brand)));
  }

  /**
   * Get brand by ID
   */
  static async getBrandById(brandId, options = {}) {
    const { includeMembers = true } = options;

    const queryOptions = {
      include: [
        {
          association: 'logoFile',
          required: false,
        },
      ],
    };

    if (includeMembers) {
      queryOptions.include.push({
        model: BrandMember,
        include: [{ model: User, attributes: ['id', 'username', 'avatar', 'level'] }],
      });
    }

    const brand = await Brand.findByPk(brandId, queryOptions);

    if (!brand) {
      throw new BrandNotFoundError();
    }

    // Return formatted response with pre-signed logo URL
    return await createBrandResponse(brand);
  }

  /**
   * Create new brand
   */
  static async createBrand(userId, data, file = null) {
    const BRAND_CREATION_COST = 40; // Стоимость создания бренда в сапфирах
    const { name, description } = data;

    if (!name) {
      throw new ValidationError('Название бренда обязательно');
    }

    // Проверяем баланс сапфиров у пользователя
    const user = await User.findByPk(userId);
    if (!user) {
      throw new ValidationError('Пользователь не найден');
    }
    if (user.donate_coins < BRAND_CREATION_COST) {
      throw new ValidationError(`Недостаточно сапфиров. Требуется: ${BRAND_CREATION_COST}, у вас: ${user.donate_coins}`);
    }

    // Check if user is already a member of another brand
    const existingMembership = await BrandMember.findOne({ where: { userId } });
    if (existingMembership) {
      throw new ValidationError('Вы уже состоите в бренде. Сначала покиньте текущий бренд.');
    }

    // Check if brand with this name already exists
    const existingBrand = await Brand.findOne({ where: { name } });
    if (existingBrand) {
      throw new BrandAlreadyExistsError(name);
    }

    const t = await sequelize.transaction();
    let brand;

    try {
      // Списываем сапфиры
      await User.update(
        { donate_coins: sequelize.literal(`donate_coins - ${BRAND_CREATION_COST}`) },
        { where: { id: userId }, transaction: t }
      );

      // Cancel all pending invites/requests for this user
      await BrandInvite.update(
        { status: 'cancelled' },
        {
          where: {
            userId,
            status: 'pending',
          },
          transaction: t,
        }
      );

      // Create brand first to get ID
      brand = await Brand.create(
        {
          name,
          description,
          logo: '/logos/default.png', // Temporary, will update if file provided
          creatorId: userId,
          reputation: 0,
          profitability: 0,
          innovation: 0,
        },
        { transaction: t }
      );

      // Add creator as leader
      await BrandMember.create(
        {
          userId,
          brandId: brand.id,
          role: 'руководитель',
          joinedAt: new Date(),
        },
        { transaction: t }
      );

      await t.commit();
    } catch (error) {
      await t.rollback();
      throw error;
    }

    // Post-transaction operations (file upload, reload)
    // These happen after commit, so brand exists even if they fail
    try {
      // Upload logo to S3 after brand created (to have brandId)
      if (file) {
        const s3Key = await handleFileUpload({ file }, brand.logo, brand.id);
        await brand.update({ logo: s3Key });
      }

      // Reload brand with logoFile association
      await brand.reload({
        include: [
          {
            association: 'logoFile',
            required: false,
          },
        ],
      });

      return await createBrandResponse(brand);
    } catch (error) {
      // Log the error but still return the brand
      logger.error('Error in post-creation operations:', error);
      // Return basic brand data without associations if reload fails
      return await createBrandResponse(brand);
    }
  }

  /**
   * Update brand
   */
  static async updateBrand(brandId, userId, data, file = null) {
    // Цены на изменения
    const PRICE_CHANGE_NAME = 450;
    const PRICE_CHANGE_DESCRIPTION = 300;

    // Get raw Sequelize instance (not formatted response)
    const brand = await Brand.findByPk(brandId);

    if (!brand) {
      throw new BrandNotFoundError();
    }

    // Check permissions - только создатель может редактировать
    if (brand.creatorId !== userId) {
      throw new InsufficientPermissionsError('Только создатель бренда может изменять настройки');
    }

    const { name, description, reputation, profitability, innovation } = data;
    const updateData = {};

    // Рассчитываем стоимость изменений
    let totalCost = 0;
    if (name && name !== brand.name) totalCost += PRICE_CHANGE_NAME;
    if (description !== undefined && description !== brand.description) totalCost += PRICE_CHANGE_DESCRIPTION;

    // Списываем глэмы если есть платные изменения
    if (totalCost > 0) {
      const User = require('../../database/models/User');
      const user = await User.findByPk(userId);
      
      if (!user || user.coins < totalCost) {
        throw new InsufficientPermissionsError(`Недостаточно глэмов. Требуется: ${totalCost}`);
      }

      await user.update({ coins: user.coins - totalCost });
    }

    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (reputation !== undefined) updateData.reputation = reputation;
    if (profitability !== undefined) updateData.profitability = profitability;
    if (innovation !== undefined) updateData.innovation = innovation;

    // Update brand fields first
    await brand.update(updateData);

    // Upload logo to S3 if provided
    if (file) {
      const s3Key = await handleFileUpload({ file }, brand.logo, brand.id);
      await brand.update({ logo: s3Key });
      // Reload brand with logoFile association
      await brand.reload({
        include: [
          {
            association: 'logoFile',
            required: false,
          },
        ],
      });
    } else {
      // Reload with logoFile association even if no file uploaded
      await brand.reload({
        include: [
          {
            association: 'logoFile',
            required: false,
          },
        ],
      });
    }

    return await createBrandResponse(brand);
  }

  /**
   * Delete brand (disband)
   */
  static async deleteBrand(brandId, userId) {
    // Get raw Sequelize instance (not formatted response)
    const brand = await Brand.findByPk(brandId);

    if (!brand) {
      throw new BrandNotFoundError();
    }

    if (brand.creatorId !== userId) {
      throw new InsufficientPermissionsError('У вас нет прав для удаления этого бренда');
    }

    const t = await sequelize.transaction();
    try {
      // Delete logo file from S3
      await deleteLogo(brand.logo, brand.id);

      // Delete all related data
      await Promise.all([
        BrandMember.destroy({ where: { brandId }, transaction: t }),
        BrandInvite.destroy({ where: { brandId }, transaction: t }),
      ]);

      await brand.destroy({ transaction: t });
      await t.commit();
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * Get user's brands
   */
  static async getUserBrands(userId) {
    const brandMembers = await BrandMember.findAll({
      where: { userId },
      include: [
        {
          model: Brand,
          attributes: [
            'id',
            'name',
            'description',
            'logo',
            'creatorId',
            'level',
            'experience',
            'reputation',
            'profitability',
            'innovation',
            'maxMembers',
          ],
          include: [
            {
              association: 'logoFile',
              required: false,
            },
          ],
        },
      ],
    });

    const brands = await Promise.all(
      brandMembers.map((member) => createBrandResponse(member.Brand, member.role))
    );

    // Filter out null values (in case of errors)
    return brands.filter((brand) => brand !== null);
  }

  /**
   * Get brand stats
   */
  static async getBrandStats(brandId) {
    // Get raw Sequelize instance (not formatted response)
    const brand = await Brand.findByPk(brandId);

    if (!brand) {
      throw new BrandNotFoundError();
    }

    // Calculate real members count from database
    const totalMembers = await BrandMember.count({
      where: { brandId: brand.id },
    });

    return {
      reputation: brand.reputation,
      profitability: brand.profitability,
      innovation: brand.innovation,
      level: brand.level,
      experience: brand.experience,
      totalMembers,
    };
  }
}

module.exports = BrandService;
