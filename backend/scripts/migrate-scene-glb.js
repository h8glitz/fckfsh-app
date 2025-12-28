/**
 * Скрипт для миграции Scene.glb из фронтенда в S3
 * Поддерживает как Scene.glb так и FFF.glb
 */

require('dotenv').config();
const fs = require('fs').promises;
const path = require('path');
const S3StorageService = require('../modules/file-storage/services/S3StorageService');

async function migrateSceneGlb() {
  console.log('🎭 Миграция Scene.glb в S3...\n');

  // Пробуем найти файл - сначала FFF.glb, потом Scene.glb
  const possiblePaths = [
    path.join(__dirname, '../../frontend/public/3D/FFF.glb'),
    path.join(__dirname, '../../frontend/public/3D/Scene.glb'),
    path.join(__dirname, '../../frontend/public/models/FFF.glb'),
    path.join(__dirname, '../../frontend/public/models/Scene.glb'),
  ];

  let scenePath = null;
  for (const p of possiblePaths) {
    try {
      await fs.access(p);
      scenePath = p;
      console.log('✅ Найден файл:', p);
      break;
    } catch {
      // Файл не найден, пробуем следующий
    }
  }

  if (!scenePath) {
    console.error('❌ Файл сцены не найден. Положите FFF.glb или Scene.glb в одну из папок:');
    possiblePaths.forEach(p => console.log('   -', p));
    process.exit(1);
  }

  try {
    // Читаем файл
    const fileBuffer = await fs.readFile(scenePath);
    const stats = await fs.stat(scenePath);

    console.log(`📊 Размер файла: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    console.log('⬆️  Загружаем в S3...\n');

    // Загружаем в S3
    const { s3Key, size, etag } = await S3StorageService.upload(fileBuffer, {
      category: 'scenes',
      fileName: 'Scene.glb',
      mimeType: 'model/gltf-binary',
    });

    console.log('✅ Успешно загружено!');
    console.log(`   S3 Key: ${s3Key}`);
    console.log(`   Size: ${(size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`   ETag: ${etag}\n`);

    // Генерируем pre-signed URL для проверки
    const presignedUrl = await S3StorageService.getPresignedUrl(s3Key, 3600);
    console.log('🔗 Pre-signed URL (1 час):');
    console.log(`   ${presignedUrl.substring(0, 100)}...\n`);

    console.log('📝 Следующие шаги:');
    console.log('   1. Обновите фронтенд для загрузки Scene.glb из S3');
    console.log('   2. Используйте endpoint /api/files/system/Scene.glb');
    console.log('   3. Удалите локальный файл Scene.glb после проверки\n');

    console.log('✅ Миграция Scene.glb завершена! 🎉\n');
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error('❌ Файл Scene.glb не найден по пути:', scenePath);
    } else {
      console.error('❌ Ошибка при миграции:', error.message);
      console.error(error);
    }
    process.exit(1);
  }
}

migrateSceneGlb();
