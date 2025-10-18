const { Shop, Item, File } = require('../models');

async function testShopResponse() {
  console.log('Testing shop response...\n');
  
  const items = await Shop.findAll({
    include: [{ 
      model: Item, 
      as: 'item',
      include: [
        { model: File, as: 'modelFile', required: false },
        { model: File, as: 'imageFile', required: false },
      ],
    }],
    limit: 3,
  });
  
  console.log(`Found ${items.length} items in shop\n`);
  
  for (const shopItem of items) {
    const item = shopItem.item;
    console.log(`Item: ${item.name}`);
    console.log(`  Has imageFile: ${!!item.imageFile}`);
    console.log(`  Has modelFile: ${!!item.modelFile}`);
    
    if (item.imageFile) {
      console.log(`  Image s3Key: ${item.imageFile.s3Key}`);
      
      // Try to get pre-signed URL
      try {
        const imageUrl = await item.getImagePresignedUrl();
        console.log(`  Image URL: ${imageUrl.substring(0, 80)}...`);
      } catch (e) {
        console.log(`  ERROR getting image URL: ${e.message}`);
      }
    }
    
    if (item.modelFile) {
      console.log(`  Model s3Key: ${item.modelFile.s3Key}`);
    }
    
    console.log('');
  }
  
  process.exit(0);
}

testShopResponse();

