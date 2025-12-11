/**
 * Brand Controller - CRUD operations
 * Handles HTTP requests for brand CRUD operations
 */

const BrandService = require('../services/BrandService');
const logger = require('../../../config/winston').createModuleLogger({ module: 'brand' });

/**
 * Get all brands
 * GET /brands
 */
exports.getAllBrands = async (req, res, next) => {
  try {
    const brands = await BrandService.getAllBrands();
    res.status(200).json(brands);
  } catch (error) {
    next(error);
  }
};

/**
 * Get brand by ID
 * GET /brands/:id
 */
exports.getBrandById = async (req, res, next) => {
  try {
    const brand = await BrandService.getBrandById(req.params.id);
    res.status(200).json(brand);
  } catch (error) {
    next(error);
  }
};

/**
 * Create new brand
 * POST /brands
 */
exports.createBrand = async (req, res, next) => {
  try {
    const brand = await BrandService.createBrand(req.user.id, req.body, req.file);
    res.status(201).json({
      message: 'Бренд успешно создан',
      brand,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update brand
 * PUT /brands/:id
 */
exports.updateBrand = async (req, res, next) => {
  try {
    const brand = await BrandService.updateBrand(req.params.id, req.user.id, req.body, req.file);
    res.status(200).json({
      message: 'Бренд успешно обновлен',
      brand,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete brand (disband)
 * DELETE /brands/:id
 */
exports.deleteBrand = async (req, res, next) => {
  try {
    await BrandService.deleteBrand(req.params.id, req.user.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

/**
 * Get user's brands
 * GET /brands/user
 */
exports.getUserBrands = async (req, res, next) => {
  try {
    const brands = await BrandService.getUserBrands(req.user.id);
    res.status(200).json(brands);
  } catch (error) {
    logger.error('Error in getUserBrands:', error);
    next(error);
  }
};

/**
 * Get brand stats
 * GET /brands/:brandId/stats
 */
exports.getBrandStats = async (req, res, next) => {
  try {
    const stats = await BrandService.getBrandStats(req.params.id);
    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

/**
 * Subscribe to brand
 * POST /brands/:id/subscribe
 */
exports.subscribeToBrand = async (req, res, next) => {
  try {
    const { BrandSubscription, Brand } = require('../../database/models');
    const brandId = parseInt(req.params.id);
    const userId = req.user.id;

    // Check if brand exists
    const brand = await Brand.findByPk(brandId);
    if (!brand) {
      return res.status(404).json({ message: 'Бренд не найден' });
    }

    // Check if already subscribed
    const existing = await BrandSubscription.findOne({
      where: { userId, brandId }
    });

    if (existing) {
      return res.status(400).json({ message: 'Вы уже подписаны на этот бренд' });
    }

    // Create subscription
    await BrandSubscription.create({ userId, brandId });

    res.status(200).json({ message: 'Подписка оформлена', subscribed: true });
  } catch (error) {
    logger.error('Error subscribing to brand:', error);
    next(error);
  }
};

/**
 * Unsubscribe from brand
 * POST /brands/:id/unsubscribe
 */
exports.unsubscribeFromBrand = async (req, res, next) => {
  try {
    const { BrandSubscription } = require('../../database/models');
    const brandId = parseInt(req.params.id);
    const userId = req.user.id;

    const subscription = await BrandSubscription.findOne({
      where: { userId, brandId }
    });

    if (!subscription) {
      return res.status(400).json({ message: 'Вы не подписаны на этот бренд' });
    }

    await subscription.destroy();

    res.status(200).json({ message: 'Подписка отменена', subscribed: false });
  } catch (error) {
    logger.error('Error unsubscribing from brand:', error);
    next(error);
  }
};

/**
 * Check subscription status
 * GET /brands/:id/subscription
 */
exports.getSubscriptionStatus = async (req, res, next) => {
  try {
    const { BrandSubscription } = require('../../database/models');
    const brandId = parseInt(req.params.id);
    const userId = req.user.id;

    const subscription = await BrandSubscription.findOne({
      where: { userId, brandId }
    });

    res.status(200).json({ subscribed: !!subscription });
  } catch (error) {
    logger.error('Error checking subscription status:', error);
    next(error);
  }
};


/**
 * Get user's subscribed brands
 * GET /brands/subscriptions
 */
exports.getSubscribedBrands = async (req, res, next) => {
  try {
    const { BrandSubscription, Brand } = require('../../database/models');
    const userId = req.user.id;

    const subscriptions = await BrandSubscription.findAll({
      where: { userId },
      include: [{
        model: Brand,
        attributes: ['id', 'name', 'description', 'logo', 'createdAt']
      }]
    });

    const brands = subscriptions.map(sub => sub.Brand).filter(Boolean);
    res.status(200).json(brands);
  } catch (error) {
    logger.error('Error getting subscribed brands:', error);
    next(error);
  }
};
