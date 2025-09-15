/**
 * Вспомогательные функции для работы с JWT
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Проверка и установка JWT-секрета
exports.ensureJwtSecret = () => {
  console.log('🔐 JwtHelper: Проверка наличия JWT_SECRET');
  try {
    const envPath = path.join(process.cwd(), '.env');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
      console.log('📄 JwtHelper: Файл .env найден и прочитан');
    } else {
      console.log('⚠️ JwtHelper: Файл .env не найден');
    }
    
    // Проверяем, есть ли JWT_SECRET в .env
    if (!process.env.JWT_SECRET && !envContent.includes('JWT_SECRET=')) {
      console.log('🔑 JwtHelper: JWT_SECRET отсутствует, генерируем новый');
      const randomSecret = crypto.randomBytes(64).toString('hex');
      
      // Добавляем JWT_SECRET в .env
      const newEnvContent = envContent +
        (envContent && !envContent.endsWith('\n') ? '\n' : '') +
        `JWT_SECRET=${randomSecret}\n`;
      
      fs.writeFileSync(envPath, newEnvContent);
      process.env.JWT_SECRET = randomSecret;
      console.log('✅ JwtHelper: Новый JWT_SECRET сгенерирован и сохранен в .env');
    } else {
      console.log('✅ JwtHelper: JWT_SECRET уже существует');
    }
  } catch (error) {
    console.error('❌ JwtHelper: Ошибка при обеспечении JWT_SECRET:', error);
    console.warn('⚠️ JwtHelper: Используется дефолтное значение для JWT_SECRET');
    
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'default_secret_key_change_this_in_production';
    }
  }
};

// Получение JWT секрета из переменных окружения или использование дефолтного значения
exports.getJwtSecret = () => {
  console.log('🔍 JwtHelper: Запрос JWT секрета');
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.warn('⚠️ JwtHelper: JWT_SECRET не определен в .env, используется дефолтное значение');
    return 'default_secret_key_change_this_in_production';
  }
  console.log('✅ JwtHelper: JWT секрет получен из переменных окружения');
  return secret;
};