

-- Удаление таблицы PackItems (зависит от Packs)
DROP TABLE IF EXISTS "PackItems" CASCADE;

-- Удаление таблицы Packs
DROP TABLE IF EXISTS "Packs" CASCADE;

-- Удаление таблицы GameParticipants (зависит от Games)
DROP TABLE IF EXISTS "GameParticipants" CASCADE;

-- Удаление таблицы Games
DROP TABLE IF EXISTS "Games" CASCADE;

-- Удаление таблицы Friends
DROP TABLE IF EXISTS "Friends" CASCADE;

-- Логирование выполнения миграции
SELECT 'Миграция по удалению таблиц Packs, PackItems, Games, GameParticipants, Friends выполнена успешно' AS status;