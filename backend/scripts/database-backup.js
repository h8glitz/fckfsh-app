const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const config = require('../config/config.json');

// ������� ���������� ��� �������
const backupDir = path.join(__dirname, '../backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir);
}

// �������� ���� ��� ����� �����
const getDateTime = () => {
  const now = new Date();
  return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
};

// ������� ��� �������� ������
const createBackup = (env = 'development') => {
  const { username, password, database, host } = config[env];
  const timestamp = getDateTime();
  const fileName = `${database}_backup_${timestamp}.sql`;
  const filePath = path.join(backupDir, fileName);
  
  const envVars = { ...process.env };
  if (password) {
    envVars.PGPASSWORD = password;
  }

  console.log(`������� ����� ���� ${database}...`);
  
  const dumpProcess = spawn('pg_dump', [
    '-h', host,
    '-U', username,
    '-d', database,
    '-F', 'c',
    '-f', filePath,
    '-v'
  ], { env: envVars });

  dumpProcess.stdout.on('data', (data) => {
    console.log(`${data}`);
  });

  dumpProcess.stderr.on('data', (data) => {
    console.log(`${data}`);
  });

  dumpProcess.on('close', (code) => {
    if (code === 0) {
      console.log(`����� ������� ������: ${filePath}`);
    } else {
      console.error(`������, ���: ${code}`);
    }
  });
};

// ������� ��� �������������� �� ������
const restoreBackup = (backupFile, env = 'development') => {
  const { username, password, database, host } = config[env];
  const filePath = path.resolve(backupFile);
  
  if (!fs.existsSync(filePath)) {
    console.error(`���� ������ �� ������: ${filePath}`);
    return;
  }

  const envVars = { ...process.env };
  if (password) {
    envVars.PGPASSWORD = password;
  }

  console.log(`��������������� ���� ${database} �� ${filePath}...`);
  
  const restoreProcess = spawn('pg_restore', [
    '-h', host,
    '-U', username,
    '-d', database,
    '-c',
    '-v',
    filePath
  ], { env: envVars });

  restoreProcess.stdout.on('data', (data) => {
    console.log(`${data}`);
  });

  restoreProcess.stderr.on('data', (data) => {
    console.log(`${data}`);
  });

  restoreProcess.on('close', (code) => {
    if (code === 0) {
      console.log(`���� ������� ������������� ��: ${filePath}`);
    } else {
      console.error(`������ ��������������, ���: ${code}`);
    }
  });
};

// ��������� ����������
const [,, action, secondArg, thirdArg] = process.argv;

if (action === 'backup') {
  const env = secondArg || 'development';
  createBackup(env);
} else if (action === 'restore') {
  if (!secondArg) {
    console.error('������� ���� � ����� ������');
    process.exit(1);
  }
  const env = thirdArg || 'development';
  restoreBackup(secondArg, env);
} else {
  console.log(`
�������������:
  node database-backup.js backup [���������]    - ������� �����
  node database-backup.js restore <����> [���������]    - ������������ �� ������
  
�������:
  node database-backup.js backup                  - ����� development ����
  node database-backup.js backup production       - ����� production ����
  node database-backup.js restore ./backups/fckfsh_backup_20250701_1200.sql
  `);
}
