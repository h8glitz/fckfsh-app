/**
 * Автоматическая настройка CORS для S3 бакета
 * 
 * Использование:
 *   node scripts/setup-s3-cors.js
 */

const { S3Client, PutBucketCorsCommand, GetBucketCorsCommand } = require('@aws-sdk/client-s3');
require('dotenv').config();

const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT || 'https://s3.cloud.ru',
  region: process.env.S3_REGION || 'ru-central-1',
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
  },
  forcePathStyle: true
});

const bucketName = process.env.S3_BUCKET_NAME || 'project-files';

// Получите ваш продакшн домен из переменных окружения или укажите напрямую
const PRODUCTION_DOMAIN = process.env.FRONTEND_URL || 'https://asdajfjasdasldal.ru';

const corsConfiguration = {
  CORSRules: [
    {
      AllowedOrigins: [
        'https://asdajfjasdasldal.ru',  // Продакшн домен
        PRODUCTION_DOMAIN,              // Дополнительный домен из .env
        'http://localhost:3000',
        'http://localhost:5173',
        'http://localhost:5000'
      ].filter((v, i, a) => a.indexOf(v) === i),  // Убираем дубликаты
      AllowedMethods: ['GET', 'HEAD'],
      AllowedHeaders: ['*'],
      ExposeHeaders: [
        'ETag',
        'Content-Length',
        'Content-Type',
        'x-amz-request-id',
        'x-amz-id-2',
        'x-amz-version-id'
      ],
      MaxAgeSeconds: 3600
    }
  ]
};

async function setupCORS() {
  try {
    console.log('🔧 Настройка CORS для S3 бакета:', bucketName);
    console.log('📍 Endpoint:', process.env.S3_ENDPOINT);
    console.log('🌐 Разрешенные домены:', corsConfiguration.CORSRules[0].AllowedOrigins.join(', '));
    
    // Проверяем текущие настройки CORS
    try {
      const getCurrentCorsCommand = new GetBucketCorsCommand({ Bucket: bucketName });
      const currentCors = await s3Client.send(getCurrentCorsCommand);
      console.log('\n📋 Текущие настройки CORS:');
      console.log(JSON.stringify(currentCors.CORSRules, null, 2));
    } catch (error) {
      if (error.name === 'NoSuchCORSConfiguration') {
        console.log('\n⚠️  CORS не настроен для бакета');
      } else {
        console.log('\n⚠️  Не удалось получить текущие настройки CORS:', error.message);
      }
    }

    // Устанавливаем новые настройки CORS
    const putCorsCommand = new PutBucketCorsCommand({
      Bucket: bucketName,
      CORSConfiguration: corsConfiguration
    });

    await s3Client.send(putCorsCommand);
    
    console.log('\n✅ CORS успешно настроен!');
    console.log('\n📄 Примененная конфигурация:');
    console.log(JSON.stringify(corsConfiguration, null, 2));
    
    // Проверяем что CORS применился
    console.log('\n🔍 Проверяем примененные настройки...');
    const getUpdatedCorsCommand = new GetBucketCorsCommand({ Bucket: bucketName });
    const updatedCors = await s3Client.send(getUpdatedCorsCommand);
    
    console.log('\n✅ CORS применен успешно!');
    console.log(JSON.stringify(updatedCors.CORSRules, null, 2));
    
    console.log('\n🎉 Готово! Теперь файлы из S3 будут доступны из браузера.');
    console.log('\n📝 Следующие шаги:');
    console.log('   1. Обновите страницу приложения (Ctrl+F5)');
    console.log('   2. Проверьте что Scene.glb загружается');
    console.log('   3. Проверьте что картинки в магазине отображаются');
    
  } catch (error) {
    console.error('\n❌ Ошибка при настройке CORS:', error.message);
    
    if (error.name === 'AccessDenied') {
      console.error('\n💡 У вас недостаточно прав для настройки CORS.');
      console.error('   Обратитесь к администратору S3 или настройте CORS вручную:');
      console.error('   1. Откройте консоль Cloud.ru');
      console.error('   2. Перейдите в Object Storage → project-files');
      console.error('   3. Найдите раздел "CORS"');
      console.error('   4. Добавьте конфигурацию из файла backend/docs/S3_CORS_SETUP.md');
    } else if (error.name === 'NoSuchBucket') {
      console.error('\n💡 Бакет не найден:', bucketName);
      console.error('   Проверьте переменную окружения S3_BUCKET_NAME в .env файле');
    } else {
      console.error('\n💡 Полная информация об ошибке:');
      console.error(error);
    }
    
    process.exit(1);
  }
}

// Запускаем
setupCORS().then(() => {
  process.exit(0);
}).catch((error) => {
  console.error('Неожиданная ошибка:', error);
  process.exit(1);
});

