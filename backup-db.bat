@echo off
echo Запуск скрипта резервного копирования базы данных...
cd backend
node scripts/database-backup-tool.js
pause 