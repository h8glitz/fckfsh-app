const express = require('express');
const router = express.Router();

// Импортируем маршруты
const authRoutes = require('./authRoutes');
const brandRoutes = require('./brandRoutes');
const shopRoutes = require('./shopRoutes');
const userItemRoutes = require('./userItemRoutes');
const newsRoutes = require('./newsRoutes');
const gamesRoutes = require('./gamesRoutes');
const tradeRoutes = require('./tradeRoutes');
const userRoutes = require('./userRoutes');
const adminRoutes = require('./adminRoutes');
const adminUserRoutes = require('./adminUserRoutes');
const showRoutes = require('./showRoutes');
const friendRoutes = require('./friendRoutes');

// Подключаем маршруты
router.use('/auth', authRoutes);
router.use('/brands', brandRoutes);
router.use('/shop', shopRoutes);
router.use('/user-items', userItemRoutes);
router.use('/news', newsRoutes);
router.use('/games', gamesRoutes);
router.use('/trades', tradeRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/admin/users', adminUserRoutes);
router.use('/shows', showRoutes);
router.use('/friends', friendRoutes);
// Добавляем маршрут items для поддержки загрузки моделей
router.use('/items', userItemRoutes);

// Базовый маршрут API
router.get('/', (req, res) => {
  res.json({ message: 'Добро пожаловать в API!' });
});

module.exports = router; 