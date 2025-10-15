const S3StorageService = require('../services/storage/S3StorageService');

async function countFiles() {
  try {
    const models = await S3StorageService.listFiles('item_models/');
    const images = await S3StorageService.listFiles('item_images/');
    
    console.log('\n=== S3 STORAGE ===\n');
    console.log('3D Modeli (item_models/):', models.length);
    console.log('Izobrazheniya (item_images/):', images.length);
    console.log('Vsego:', models.length + images.length);
    console.log('\n');
    
    console.log('Models:');
    models.forEach(m => console.log('  -', m.Key));
    
    console.log('\nImages:');
    images.forEach(i => console.log('  -', i.Key));
    
  } catch (error) {
    console.error('Error:', error.message);
  }
  process.exit(0);
}

countFiles();

