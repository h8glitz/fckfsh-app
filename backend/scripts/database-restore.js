const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');
require('dotenv').config();

// Получаем параметры базы данных из переменных окружения или значений по умолчанию
const dbConfig = {
  database: process.env.DB_NAME || 'fckfsh',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '9044',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
};

// Директория с бэкапами
const backupDir = path.join(__dirname, '../backups');

// Проверяем существование директории с бэкапами
if (!fs.existsSync(backupDir)) {
  console.error(`Директория с бэкапами не найдена: ${backupDir}`);
  process.exit(1);
}

// Получаем список файлов бэкапов
const backupFiles = fs
  .readdirSync(backupDir)
  .filter((file) => file.startsWith('backup_') && file.endsWith('.sql'))
  .sort()
  .reverse(); // Сортируем по убыванию, чтобы последние были в начале

if (backupFiles.length === 0) {
  console.error('Файлы бэкапов не найдены');
  process.exit(1);
}

console.log('Доступные файлы бэкапов:');
backupFiles.forEach((file, index) => {
  console.log(`${index + 1}. ${file}`);
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question('Введите номер файла для восстановления: ', (answer) => {
  const fileIndex = parseInt(answer) - 1;

  if (isNaN(fileIndex) || fileIndex < 0 || fileIndex >= backupFiles.length) {
    console.error('Неверный номер файла');
    rl.close();
    process.exit(1);
  }

  const selectedFile = backupFiles[fileIndex];
  const backupFilePath = path.join(backupDir, selectedFile);

  rl.question(
    `Восстановить базу данных ${dbConfig.database} из файла ${selectedFile}? (y/n): `,
    (confirm) => {
      if (confirm.toLowerCase() !== 'y') {
        console.log('Восстановление отменено');
        rl.close();
        return;
      }

      console.log(`Восстанавливаю базу данных из файла: ${backupFilePath}`);

      // Команда для восстановления бэкапа
      const env = { ...process.env, PGPASSWORD: dbConfig.password };

      // Используем pg_restore для формата -Fc
      const pg_restore = spawn(
        'pg_restore',
        [
          `-h${dbConfig.host}`,
          `-p${dbConfig.port}`,
          `-U${dbConfig.user}`,
          '-v', // Подробный режим
          '-c', // Очищаем базу перед восстановлением
          '-d',
          dbConfig.database, // База данных
          backupFilePath, // Файл бэкапа
        ],
        { env }
      );

      pg_restore.stdout.on('data', (data) => {
        console.log(`stdout: ${data}`);
      });

      pg_restore.stderr.on('data', (data) => {
        console.log(`stderr: ${data}`);
      });

      pg_restore.on('close', (code) => {
        if (code === 0) {
          console.log('Восстановление базы данных успешно завершено');
        } else {
          console.log(
            `Восстановление завершено с кодом: ${code}. Некоторые предупреждения могут быть нормальным явлением.`
          );
        }
        rl.close();
      });
    }
  );
});
