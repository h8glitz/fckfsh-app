const express = require('express');
const { Shop, Item, File } = require('../models');

async function formatItemWithUrls(item) {
  const itemData = item.toJSON ? item.toJSON() : item;
  
  try {
    if (item.getModelPresignedUrl) {
      itemData.modelUrl = await item.getModelPresignedUrl();
    }
    if (item.getImagePresignedUrl) {
      const imageUrl = await item.getImagePresignedUrl();
      itemData.images = imageUrl ? [imageUrl] : [];
      itemData.image = imageUrl;
    }
  } catch (error) {
    console.error('Error generating pre-signed URLs for item:', item.id, error.message);
  }
  
  return itemData;
}

async function testShopAPI() {
  console.log('\n=== TESTING SHOP API ===\n');
  
  const items = await Shop.findAll({
    include: [{ 
      model: Item, 
      as: 'item',
      include: [
        { model: File, as: 'modelFile', required: false },
        { model: File, as: 'imageFile', required: false },
      ],
    }],
    limit: 2,
  });
  
  const formattedItems = await Promise.all(items.map(async (shopItem) => {
    let itemData = null;
    
    if (shopItem.item) {
      itemData = await formatItemWithUrls(shopItem.item);
    }
    
    return {
      id: shopItem.id,
      itemId: shopItem.itemId,
      priceType: shopItem.priceType,
      price: shopItem.price,
      item: itemData,
    };
  }));
  
  console.log('Shop response (first 2 items):');
  console.log(JSON.stringify(formattedItems, null, 2));
  
  process.exit(0);
}

testShopAPI();

