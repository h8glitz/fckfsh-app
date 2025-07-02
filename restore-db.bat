@echo off
echo Запуск скрипта восстановления базы данных...
cd backend
node scripts/database-restore.js
pause 