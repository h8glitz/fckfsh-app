/**
 * Вспомогательные функции для работы с JWT
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// Проверка и установка JWT-секрета
exports.ensureJwtSecret = () => {
  try {
    const envPath = path.join(process.cwd(), '.env');
    let envContent = '';
    
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }
    
    // Проверяем, есть ли JWT_SECRET в .env
    if (!process.env.JWT_SECRET && !envContent.includes('JWT_SECRET=')) {
      const randomSecret = crypto.randomBytes(64).toString('hex');
      
      // Добавляем JWT_SECRET в .env
      const newEnvContent = envContent +
        (envContent && !envContent.endsWith('\n') ? '\n' : '') +
        `JWT_SECRET=${randomSecret}\n`;
      
      fs.writeFileSync(envPath, newEnvContent);
      process.env.JWT_SECRET = randomSecret;
      
      console.log('JWT_SECRET был создан и добавлен в .env');
    }
  } catch (error) {
    console.error('Ошибка при обеспечении JWT_SECRET:', error);
    console.warn('Используется дефолтное значение для JWT_SECRET');
    
    if (!process.env.JWT_SECRET) {
      process.env.JWT_SECRET = 'default_secret_key_change_this_in_production';
    }
  }
};

// Получение JWT секрета из переменных окружения или использование дефолтного значения
exports.getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.warn('Внимание: JWT_SECRET не определен в .env, используется дефолтное значение');
    return 'default_secret_key_change_this_in_production';
  }
  return secret;
}; 