/**
 * Shop Service - Business logic for shop operations
 * Handles shop inventory and listings
 */

const { Shop, Item } = require('../../database');
const { Op } = require('sequelize');

class ShopService {
  /**
   * Get shop listings
   */
  static async getShopListings() {
    return await Shop.findAll({
      include: [
        {
          model: Item,
          as: 'item',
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

  /**
   * Update shop inventory (rotate items)
   */
  static async updateShop() {
    // Clear current shop
    await Shop.destroy({ where: {} });
    
    // Get items for sale with coins
    const coinsItems = await Item.findAll({
      where: { shopPriceType: 'coins' },
    });
    
    // Get items for sale with donate_coins
    const donateCoinsItems = await Item.findAll({
      where: { shopPriceType: 'donate_coins' },
    });
    
    const shopItems = [];
    
    // Select up to 4 random coin items
    if (coinsItems.length > 0) {
      const shuffledCoinsItems = coinsItems.sort(() => 0.5 - Math.random());
      const selectedCoinsItems = shuffledCoinsItems.slice(0, Math.min(4, coinsItems.length));
      
      for (const item of selectedCoinsItems) {
        shopItems.push({
          itemId: item.id,
          priceType: 'coins',
          price: item.shopPrice || 0,
          stock: 100,
        });
      }
    }
    
    // Select up to 4 random donate_coin items
    if (donateCoinsItems.length > 0) {
      const shuffledDonateItems = donateCoinsItems.sort(() => 0.5 - Math.random());
      const selectedDonateItems = shuffledDonateItems.slice(0, Math.min(4, donateCoinsItems.length));
      
      for (const item of selectedDonateItems) {
        shopItems.push({
          itemId: item.id,
          priceType: 'donate_coins',
          price: item.shopPrice || 0,
          stock: 100,
        });
      }
    }
    
    // Add all items to shop
    await Shop.bulkCreate(shopItems);
    
    return shopItems.length;
  }
}

module.exports = ShopService;

