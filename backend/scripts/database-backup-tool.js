const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Получаем параметры базы данных из переменных окружения или значений по умолчанию
const dbConfig = {
  database: process.env.DB_NAME || 'fckfsh',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '9044',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
};

// Создаем директорию для бэкапов, если она не существует
const backupDir = path.join(__dirname, '../backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir);
}

// Генерируем имя файла с датой
const now = new Date();
const dateStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}_${now.getHours().toString().padStart(2, '0')}-${now.getMinutes().toString().padStart(2, '0')}`;
const fileName = path.join(backupDir, `backup_${dbConfig.database}_${dateStr}.sql`);

console.log('Создаю резервную копию базы данных...');
console.log(`База: ${dbConfig.database}`);
console.log(`Файл: ${fileName}`);

// Команда для создания бэкапа
const env = { ...process.env, PGPASSWORD: dbConfig.password };
const pg_dump = spawn(
  'pg_dump',
  [
    `-h${dbConfig.host}`,
    `-p${dbConfig.port}`,
    `-U${dbConfig.user}`,
    '-Fc', // Используем кастомный формат (сжатый)
    '-v', // Подробный режим
    `-f${fileName}`, // Имя файла
    dbConfig.database,
  ],
  { env }
);

pg_dump.stdout.on('data', (data) => {
  console.log(`stdout: ${data}`);
});

pg_dump.stderr.on('data', (data) => {
  console.log(`stderr: ${data}`);
});

pg_dump.on('close', (code) => {
  if (code === 0) {
    console.log(`Резервная копия успешно создана: ${fileName}`);
  } else {
    console.error(`Ошибка при создании резервной копии, код выхода: ${code}`);
  }
});
