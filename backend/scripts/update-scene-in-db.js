const {File} = require('../models');
const fs = require('fs').promises;
const path = require('path');

async function updateSceneRecord() {
  try {
    // Новый s3Key из миграции
    const newS3Key = 'scenes/scene-1760531873656-2ec51a42.glb';
    const scenePath = path.join(__dirname, '../../frontend/public/3D/Scene.glb');
    
    // Получаем размер файла
    const stats = await fs.stat(scenePath);
    
    // Обновляем или создаём запись
    const [file, created] = await File.findOrCreate({
      where: { originalName: 'Scene.glb', ownerType: 'user', ownerId: 0 },
      defaults: {
        category: 'scenes',
        originalName: 'Scene.glb',
        storedName: 'scene-1760531873656-2ec51a42.glb',
        mimeType: 'model/gltf-binary',
        size: stats.size,
        s3Key: newS3Key,
        s3Url: null,
        migratedAt: new Date(),
        s3Verified: true,
        ownerType: 'user',
        ownerId: 0,
      },
    });
    
    if (!created) {
      // Обновляем существующую запись
      await file.update({
        category: 'scenes',
        storedName: 'scene-1760531873656-2ec51a42.glb',
        s3Key: newS3Key,
        size: stats.size,
        migratedAt: new Date(),
        s3Verified: true,
      });
      console.log('Scene.glb record updated in DB');
    } else {
      console.log('Scene.glb record created in DB');
    }
    
    console.log('  s3Key:', file.s3Key);
    console.log('  category:', file.category);
    console.log('  size:', (file.size / 1024).toFixed(2), 'KB');
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

updateSceneRecord();

