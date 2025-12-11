# Отладка системы Daily Rewards

## 🛠️ Консольные команды для разработки

В режиме разработки доступны следующие команды в консоли браузера:

### 1. Показать модалку прямо сейчас
```javascript
window.showDailyRewards()
```

### 2. Включить принудительный показ модалки при каждой загрузке
```javascript
window.forceDailyRewards(true)   // включить
window.forceDailyRewards(false)  // выключить
```
После включения перезагрузите страницу.

### 3. Сбросить дату последнего показа
```javascript
window.resetDailyRewards()
```
После сброса перезагрузите страницу.

## 📊 Мощный скрипт для отладки всех сценариев

Используйте готовый скрипт `backend/scripts/debug-daily-rewards.js`:

### 📋 Все доступные команды:

```bash
# Полный сброс пользователя
node backend/scripts/debug-daily-rewards.js reset h8glitz

# Пропустить 1 день (можно сделать check-in сегодня)
node backend/scripts/debug-daily-rewards.js skip-day h8glitz

# Пропустить несколько дней
node backend/scripts/debug-daily-rewards.js skip-days h8glitz 3

# Установить конкретный стрик
node backend/scripts/debug-daily-rewards.js set-streak h8glitz 20

# Симулировать сценарий с прощением
node backend/scripts/debug-daily-rewards.js simulate-forgive h8glitz

# Пометить что прощение уже использовано
node backend/scripts/debug-daily-rewards.js use-forgive h8glitz

# Установить конкретную дату последнего check-in
node backend/scripts/debug-daily-rewards.js set-last-checkin h8glitz 2024-11-17

# Показать текущий статус пользователя
node backend/scripts/debug-daily-rewards.js status h8glitz

# Показать статус всех пользователей
node backend/scripts/debug-daily-rewards.js status-all
```

### 🎯 Примеры тестовых сценариев:

#### 1. Тест прощения (пропустил 1 день)
```bash
# Пропустить 1 день
node backend/scripts/debug-daily-rewards.js simulate-forgive h8glitz
# Зайти в приложение - стрик продолжится, прощение используется
```

#### 2. Тест сброса стрика (пропустил 2+ дня)
```bash
# Пропустить 3 дня
node backend/scripts/debug-daily-rewards.js skip-days h8glitz 3
# Зайти в приложение - стрик сбросится на 1
```

#### 3. Тест получения награды
```bash
# Установить стрик на 1 меньше цели (например, если цель 3 дня)
node backend/scripts/debug-daily-rewards.js set-streak h8glitz 2
# Зайти в приложение - получите награду на 3-й день
```

#### 4. Тест с использованным прощением
```bash
# Пометить что прощение уже использовано
node backend/scripts/debug-daily-rewards.js use-forgive h8glitz
# Пропустить день
node backend/scripts/debug-daily-rewards.js skip-day h8glitz
# Зайти в приложение - стрик сбросится (нет прощения)
```

## 🔍 Полезные команды localStorage

```javascript
// Посмотреть все данные daily rewards
console.log('Last shown:', localStorage.getItem('dailyRewardsLastShown'));
console.log('Force mode:', localStorage.getItem('forceDailyRewards'));

// Полная очистка
localStorage.removeItem('dailyRewardsLastShown');
localStorage.removeItem('forceDailyRewards');
```

## 💡 Советы для отладки

1. **Быстрый тест полного цикла:**
   - Включите `forceDailyRewards(true)`
   - Сбросьте стрик в базе
   - Перезагружайте страницу для теста

2. **Тест получения награды:**
   - Установите стрик на `days_required - 1`
   - Зайдите в приложение
   - Увидите получение награды

3. **Network вкладка:**
   - Следите за запросами к `/daily-rewards/*`
   - Проверяйте ответы сервера
