#!/usr/bin/env node

/**
 * Очистка дубликатов в S3
 * Оставляет только самые свежие версии файлов
 */

require('dotenv').config();
const { S3Client, ListObjectsV2Command, DeleteObjectsCommand } = require('@aws-sdk/client-s3');
const { s3Client, bucketName } = require('../config/s3Config');

const colors = {
  success: (text) => `\x1b[32m${text}\x1b[0m`,
  error: (text) => `\x1b[31m${text}\x1b[0m`,
  info: (text) => `\x1b[36m${text}\x1b[0m`,
  warn: (text) => `\x1b[33m${text}\x1b[0m`,
  bold: (text) => `\x1b[1m${text}\x1b[0m`,
};

async function listAllFiles(prefix) {
  const files = [];
  let continuationToken = null;

  do {
    const command = new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: prefix,
      ContinuationToken: continuationToken,
    });

    const response = await s3Client.send(command);
    
    if (response.Contents) {
      files.push(...response.Contents);
    }

    continuationToken = response.NextContinuationToken;
  } while (continuationToken);

  return files;
}

async function deleteFiles(keys) {
  if (keys.length === 0) return;

  // S3 позволяет удалять до 1000 файлов за раз
  const batchSize = 1000;
  
  for (let i = 0; i < keys.length; i += batchSize) {
    const batch = keys.slice(i, i + batchSize);
    
    const command = new DeleteObjectsCommand({
      Bucket: bucketName,
      Delete: {
        Objects: batch.map(key => ({ Key: key })),
        Quiet: false,
      },
    });

    await s3Client.send(command);
  }
}

function groupFilesByBase(files, pattern) {
  const groups = {};
  
  files.forEach(file => {
    const match = file.Key.match(pattern);
    if (match) {
      const baseId = match[1];
      if (!groups[baseId]) groups[baseId] = [];
      
      // Извлекаем timestamp из имени файла
      const timestampMatch = file.Key.match(/-(\d+)-[a-f0-9]+\.(glb|png|webp)$/);
      const timestamp = timestampMatch ? parseInt(timestampMatch[1]) : 0;
      
      groups[baseId].push({
        key: file.Key,
        timestamp: timestamp,
        size: file.Size,
        lastModified: file.LastModified,
      });
    }
  });

  return groups;
}

async function main() {
  console.log('\n' + '='.repeat(60));
  console.log(colors.bold('  CLEANUP S3 DUPLICATES'));
  console.log('='.repeat(60) + '\n');

  try {
    // Получаем все файлы
    console.log(colors.info('📂 Загрузка списка файлов из S3...'));
    const itemModels = await listAllFiles('item_models/');
    const itemImages = await listAllFiles('item_images/');
    
    console.log(colors.success(`  ✓ Найдено ${itemModels.length} моделей`));
    console.log(colors.success(`  ✓ Найдено ${itemImages.length} изображений\n`));

    // Группируем файлы
    const modelGroups = groupFilesByBase(itemModels, /item_models\/(\d+)-[a-f0-9]+-\d+-[a-f0-9]+\.glb/);
    const imageGroups = groupFilesByBase(itemImages, /item_images\/(\d+)-[a-f0-9]+-\d+-[a-f0-9]+\.(png|webp)/);

    const toDelete = [];
    let keptModels = 0;
    let keptImages = 0;

    // Обрабатываем модели
    console.log(colors.info('🔍 Поиск дубликатов моделей...'));
    Object.keys(modelGroups).forEach(baseId => {
      const files = modelGroups[baseId];
      if (files.length > 1) {
        // Сортируем по timestamp (от новых к старым)
        files.sort((a, b) => b.timestamp - a.timestamp);
        
        // Оставляем самый новый
        const keep = files[0];
        const remove = files.slice(1);
        
        console.log(colors.warn(`  Model ${baseId}: ${files.length} копий → оставляем 1 (${new Date(keep.timestamp).toISOString()})`));
        
        keptModels++;
        toDelete.push(...remove.map(f => f.key));
      } else {
        keptModels++;
      }
    });

    // Обрабатываем изображения
    console.log(colors.info('\n🔍 Поиск дубликатов изображений...'));
    Object.keys(imageGroups).forEach(baseId => {
      const files = imageGroups[baseId];
      if (files.length > 1) {
        files.sort((a, b) => b.timestamp - a.timestamp);
        
        const keep = files[0];
        const remove = files.slice(1);
        
        console.log(colors.warn(`  Image ${baseId}: ${files.length} копий → оставляем 1 (${new Date(keep.timestamp).toISOString()})`));
        
        keptImages++;
        toDelete.push(...remove.map(f => f.key));
      } else {
        keptImages++;
      }
    });

    console.log('\n' + '='.repeat(60));
    console.log(colors.bold('  SUMMARY'));
    console.log('='.repeat(60));
    console.log(colors.info(`  Всего файлов: ${itemModels.length + itemImages.length}`));
    console.log(colors.success(`  Оставляем: ${keptModels + keptImages} (${keptModels} моделей + ${keptImages} изображений)`));
    console.log(colors.error(`  Удаляем: ${toDelete.length} дубликатов\n`));

    if (toDelete.length === 0) {
      console.log(colors.success('✅ Дубликатов не найдено!\n'));
      return;
    }

    // УДАЛЕНИЕ
    console.log(colors.warn('⚠️  Начинаем удаление дубликатов...'));
    console.log(colors.warn('   Это действие необратимо!\n'));

    await deleteFiles(toDelete);

    console.log(colors.success('\n✅ Дубликаты успешно удалены!\n'));

    // Финальная проверка
    console.log(colors.info('📊 Финальная статистика:'));
    const finalModels = await listAllFiles('item_models/');
    const finalImages = await listAllFiles('item_images/');
    console.log(colors.success(`  ✓ Моделей: ${finalModels.length}`));
    console.log(colors.success(`  ✓ Изображений: ${finalImages.length}`));
    console.log(colors.success(`  ✓ Всего: ${finalModels.length + finalImages.length}\n`));

  } catch (error) {
    console.error(colors.error('\n❌ Ошибка:'), error.message);
    console.error(error);
    process.exit(1);
  }
}

main();

