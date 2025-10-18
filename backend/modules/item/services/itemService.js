/**
 * Item Service - Business logic for item management
 * Handles item operations separated from HTTP layer
 */

const { Item, UserItem, ItemHistory, File, sequelize } = require('../../database');
const { Op } = require('sequelize');

class ItemService {
  /**
   * Get all items
   */
  static async getAllItems(category = null) {
    const where = {};
    if (category) {
      where.category = category;
    }

    return await Item.findAll({
      where,
      include: [
        {
          association: 'modelFile',
          required: false,
        },
        {
          association: 'imageFile',
          required: false,
        },
      ],
    });
  }

  /**
   * Get item by ID
   */
  static async getItemById(itemId) {
    return await Item.findByPk(itemId, {
      include: [
        {
          association: 'modelFile',
          required: false,
        },
        {
          association: 'imageFile',
          required: false,
        },
      ],
    });
  }

  /**
   * Get user items
   */
  static async getUserItems(userId, category = null) {
    const where = { userId };
    
    return await UserItem.findAll({
      where,
      include: [
        {
          model: Item,
          as: 'item',
          where: category ? { category } : {},
          include: [
            {
              association: 'modelFile',
              required: false,
            },
            {
              association: 'imageFile',
              required: false,
            },
          ],
        },
      ],
    });
  }
}

module.exports = ItemService;

