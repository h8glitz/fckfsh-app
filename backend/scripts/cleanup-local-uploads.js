/**
 * Скрипт для очистки локальных папок uploads после миграции в S3
 * ВНИМАНИЕ: Запускайте только после успешной миграции всех файлов в S3!
 * Иконки НЕ удаляются (uploads/icons)
 */

const fs = require('fs');
const path = require('path');
const { sequelize, File } = require('../models');

// Папки для очистки (все кроме icons)
const FOLDERS_TO_CLEAN = [
  'uploads/avatars',
  'uploads/logos',
  'uploads/items/images',
  'uploads/items/models',
  'uploads/news',
];

// Папки, которые НЕ трогаем
const PROTECTED_FOLDERS = [
  'uploads/icons',
];

async function cleanupLocalUploads() {
  console.log('🧹 Начинаем очистку локальных uploads...\n');
  console.log('⚠️  ВНИМАНИЕ: Этот скрипт удалит локальные файлы после миграции в S3!');
  console.log('⚠️  Защищённые папки (НЕ будут удалены):');
  PROTECTED_FOLDERS.forEach(folder => console.log(`   - ${folder}`));
  console.log('\n');

  try {
    await sequelize.authenticate();
    console.log('✅ Соединение с БД установлено\n');

    // 1. Проверяем статус миграции
    console.log('📊 Шаг 1: Проверка статуса миграции...\n');
    
    const [[stats]] = await sequelize.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN "s3Key" IS NOT NULL THEN 1 END) as in_s3,
        COUNT(CASE WHEN "s3Key" IS NULL THEN 1 END) as local_only
      FROM files;
    `);
    
    console.log('Статистика файлов:');
    console.log(`  Всего: ${stats.total}`);
    console.log(`  В S3: ${stats.in_s3}`);
    console.log(`  Только локально: ${stats.local_only}\n`);

    if (parseInt(stats.local_only) > 0) {
      console.log('⚠️  ПРЕДУПРЕЖДЕНИЕ: Есть файлы, которые еще не в S3!');
      console.log('⚠️  Рекомендуется сначала завершить миграцию.\n');
      
      // Показываем файлы, которые еще не в S3
      const [localFiles] = await sequelize.query(`
        SELECT id, category, "originalName", "localPath"
        FROM files
        WHERE "s3Key" IS NULL
        LIMIT 10;
      `);
      
      console.log('Файлы без S3:');
      console.table(localFiles);
      console.log('\n');
    }

    // 2. Спрашиваем подтверждение
    if (parseInt(stats.in_s3) < parseInt(stats.total) * 0.95) {
      console.log('❌ ОШИБКА: Менее 95% файлов в S3!');
      console.log('   Завершите миграцию перед очисткой.\n');
      process.exit(1);
    }

    console.log('✅ Миграция завершена (>95% файлов в S3)\n');
    console.log('🧹 Начинаем очистку локальных папок...\n');

    // 3. Очищаем каждую папку
    let totalDeleted = 0;
    let totalSize = 0;

    for (const folder of FOLDERS_TO_CLEAN) {
      const folderPath = path.join(__dirname, '..', folder);
      
      if (!fs.existsSync(folderPath)) {
        console.log(`⏭️  Папка не существует: ${folder}`);
        continue;
      }

      console.log(`🗂️  Обрабатываем: ${folder}`);
      
      try {
        const files = fs.readdirSync(folderPath);
        let folderDeleted = 0;
        let folderSize = 0;

        for (const file of files) {
          const filePath = path.join(folderPath, file);
          const stats = fs.statSync(filePath);
          
          if (stats.isFile()) {
            folderSize += stats.size;
            fs.unlinkSync(filePath);
            folderDeleted++;
          }
        }

        totalDeleted += folderDeleted;
        totalSize += folderSize;

        console.log(`   ✅ Удалено: ${folderDeleted} файлов (${(folderSize / 1024 / 1024).toFixed(2)} MB)\n`);
      } catch (error) {
        console.error(`   ❌ Ошибка при очистке ${folder}:`, error.message);
      }
    }

    console.log('\n✅ ОЧИСТКА ЗАВЕРШЕНА! 🎉\n');
    console.log('Итого:');
    console.log(`  Удалено файлов: ${totalDeleted}`);
    console.log(`  Освобождено места: ${(totalSize / 1024 / 1024).toFixed(2)} MB\n`);
    
    console.log('📁 Защищённые папки сохранены:');
    PROTECTED_FOLDERS.forEach(folder => console.log(`   ✅ ${folder}`));
    console.log('\n');

    console.log('ℹ️  Пустые папки можно удалить вручную, если они больше не нужны.');
    console.log('ℹ️  Все файлы теперь доступны через S3 с pre-signed URLs.\n');

  } catch (error) {
    console.error('\n❌ ОШИБКА:', error);
    process.exit(1);
  } finally {
    await sequelize.close();
    console.log('🔌 Соединение с БД закрыто');
  }
}

// Запускаем только если скрипт вызван напрямую
if (require.main === module) {
  console.log('\n' + '='.repeat(60));
  console.log('  СКРИПТ ОЧИСТКИ ЛОКАЛЬНЫХ UPLOADS');
  console.log('='.repeat(60) + '\n');
  
  cleanupLocalUploads();
}

module.exports = cleanupLocalUploads;

