/**
 * BrandService - Business logic for brand CRUD operations
 * Handles all brand-related business logic separated from HTTP layer
 */

const { Brand, BrandMember, User, sequelize } = require('../../models');
const { 
  BrandNotFoundError, 
  BrandAlreadyExistsError,
  InsufficientPermissionsError,
  ValidationError
} = require('../../utils/errors/BrandErrors');
const { 
  createBrandResponse, 
  handleFileUpload, 
  deleteLogo,
  calculateBrandLevel 
} = require('../../utils/brandUtils');

class BrandService {
  /**
   * Get all brands
   */
  static async getAllBrands() {
    const brands = await Brand.findAll();
    return await Promise.all(brands.map(brand => createBrandResponse(brand)));
  }

  /**
   * Get brand by ID
   */
  static async getBrandById(brandId, options = {}) {
    const { includeMembers = true } = options;
    
    const queryOptions = includeMembers 
      ? {
          include: [{ 
            model: BrandMember, 
            include: [{ model: User, attributes: ['id', 'username', 'avatar', 'level'] }] 
          }]
        }
      : {};

    const brand = await Brand.findByPk(brandId, queryOptions);
    
    if (!brand) {
      throw new BrandNotFoundError();
    }

    return brand;
  }

  /**
   * Create new brand
   */
  static async createBrand(userId, data, file = null) {
    const { name, description } = data;

    if (!name) {
      throw new ValidationError('Название бренда обязательно');
    }

    // Check if brand with this name already exists
    const existingBrand = await Brand.findOne({ where: { name } });
    if (existingBrand) {
      throw new BrandAlreadyExistsError(name);
    }

    const logo = handleFileUpload({ file }, '/logos/default.png');

    const t = await sequelize.transaction();
    try {
      // Create brand
      const brand = await Brand.create({
        name,
        description,
        logo,
        creatorId: userId,
        reputation: 0,
        profitability: 0,
        innovation: 0
      }, { transaction: t });

      // Add creator as leader
      await BrandMember.create({
        userId,
        brandId: brand.id,
        role: 'руководитель',
        joinedAt: new Date()
      }, { transaction: t });

      await t.commit();
      
      return await createBrandResponse(brand);
    } catch (error) {
      await t.rollback();
      throw error;
    }
  }

  /**
   * Update brand
   */
  static async updateBrand(brandId, userId, data, file = null) {
    const brand = await this.getBrandById(brandId, { includeMembers: false });

    // Check permissions
    const member = await BrandMember.findOne({
      where: { 
        userId, 
        brandId,
        role: { [require('sequelize').Op.in]: ['руководитель', 'admin'] }
      }
    });

    if (!member) {
      throw new InsufficientPermissionsError('У вас нет прав для обновления этого бренда');
    }

    const { name, description, reputation, profitability, innovation } = data;
    const updateData = {};
    
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (reputation !== undefined) updateData.reputation = reputation;
    if (profitability !== undefined) updateData.profitability = profitability;
    if (innovation !== undefined) updateData.innovation = innovation;

    if (file) {
      updateData.logo = handleFileUpload({ file }, brand.logo);
    }

    await brand.update(updateData);
    return await createBrandResponse(brand);
  }

  /**
   * Delete brand (disband)
   */
  static async deleteBrand(brandId, userId) {
    const brand = await this.getBrandById(brandId, { includeMembers: false });

    if (brand.creatorId !== userId) {
      throw new InsufficientPermissionsError('У вас нет прав для удаления этого бренда');
    }

    const t = await sequelize.transaction();
    try {
      // Delete logo file
      deleteLogo(brand.logo);

      // Delete all related data
      await Promise.all([
        BrandMember.destroy({ where: { brandId }, transaction: t }),
        require('../../models').BrandInvite.destroy({ where: { brandId }, transaction: t })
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
      include: [{ 
        model: Brand, 
        attributes: ['id', 'name', 'description', 'logo', 'creatorId', 'level', 'experience', 'reputation', 'profitability', 'innovation', 'maxMembers'] 
      }]
    });

    return await Promise.all(
      brandMembers.map(member => createBrandResponse(member.Brand, member.role))
    );
  }

  /**
   * Get brand stats
   */
  static async getBrandStats(brandId) {
    const brand = await this.getBrandById(brandId, { includeMembers: false });

    // Calculate real members count from database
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

module.exports = BrandService;

