/**
 * Brand Controller - CRUD operations
 * Handles HTTP requests for brand CRUD operations
 */

const BrandService = require('../services/BrandService');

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
    const brand = await BrandService.createBrand(
      req.user.id,
      req.body,
      req.file
    );
    res.status(201).json({ 
      message: 'Бренд успешно создан', 
      brand 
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
    const brand = await BrandService.updateBrand(
      req.params.id,
      req.user.id,
      req.body,
      req.file
    );
    res.status(200).json({ 
      message: 'Бренд успешно обновлен', 
      brand 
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
    console.error('Error in getUserBrands:', error);
    next(error);
  }
};

/**
 * Get brand stats
 * GET /brands/:brandId/stats
 */
exports.getBrandStats = async (req, res, next) => {
  try {
    const stats = await BrandService.getBrandStats(req.params.brandId);
    res.status(200).json(stats);
  } catch (error) {
    next(error);
  }
};

