const express = require('express');
const router = express.Router();

// Импортируем маршруты
// Modular monolith routes
const authModule = require('../modules/auth');
const authRoutes = authModule.routes;
const brandRoutes = require('./brandRoutes');
const shopRoutes = require('./shopRoutes');
const userItemRoutes = require('./userItemRoutes');
const newsRoutes = require('./newsRoutes');
const gameRoutes = require('./gameRoutes');

const tradeRoutes = require('./tradeRoutes');
const userRoutes = require('./userRoutes');
const adminRoutes = require('./adminRoutes');
const adminUserRoutes = require('./adminUserRoutes');
const showRoutes = require('./showRoutes');
const referralRoutes = require('./referralRoutes');

// S3 Storage routes (new)
const fileRoutes = require('./fileRoutes');
const migrationRoutes = require('./migrationRoutes');


// Подключаем маршруты
router.use('/auth', authRoutes);
router.use('/brands', brandRoutes);
router.use('/shop', shopRoutes);
router.use('/user-items', userItemRoutes);
router.use('/news', newsRoutes);
router.use('/games', gameRoutes);

router.use('/trades', tradeRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/admin/users', adminUserRoutes);
router.use('/shows', showRoutes);
router.use('/referral', referralRoutes);

// Добавляем маршрут items для поддержки загрузки моделей
router.use('/items', userItemRoutes);

// S3 Storage routes (new)
router.use('/files', fileRoutes);
router.use('/admin/migration', migrationRoutes);

// Базовый маршрут API
router.get('/', (req, res) => {
  res.json({ message: 'Добро пожаловать в API!' });
});

module.exports = router;