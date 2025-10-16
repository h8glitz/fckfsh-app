const express = require('express');
const router = express.Router();

// Импортируем маршруты
// Modular monolith routes
const authModule = require('../modules/auth');
const authRoutes = authModule.routes;
// Modular monolith routes (continued)
const brandModule = require('../modules/brand');
const brandRoutes = brandModule.routes;
// Shop module
const shopModule = require('../modules/shop');
const shopRoutes = shopModule.routes;
const userItemRoutes = require('./userItemRoutes');
// News module
const newsModule = require('../modules/news');
const newsRoutes = newsModule.routes;
// Item module
const itemModule = require('../modules/item');
const gameRoutes = itemModule.routes;

// Modular monolith routes (continued)
const userModule = require('../modules/user');
const userRoutes = userModule.routes.users;
const userItemRoutes_modular = userModule.routes.userItems;
const referralRoutes_modular = userModule.routes.referral;

// Exchange module
const exchangeModule = require('../modules/exchange');
const tradeRoutes = exchangeModule.routes;
// Admin module
const adminModule = require('../modules/admin');
const adminRoutes = adminModule.routes;
const adminUserRoutes = adminModule.userRoutes;
// Show module
const showModule = require('../modules/show');
const showRoutes = showModule.routes;

// Modular monolith routes (continued)
const fileStorageModule = require('../modules/file-storage');
const fileRoutes = fileStorageModule.routes;
const migrationRoutes = fileStorageModule.migrationRoutes;


// Подключаем маршруты
router.use('/auth', authRoutes);
router.use('/users', userRoutes);  // User module
router.use('/user-items', userItemRoutes_modular);  // User module
router.use('/referral', referralRoutes_modular);  // User module
router.use('/items', userItemRoutes_modular);  // Support for model loading

router.use('/brands', brandRoutes);
router.use('/shop', shopRoutes);
router.use('/news', newsRoutes);
router.use('/games', gameRoutes);
router.use('/trades', tradeRoutes);
router.use('/admin', adminRoutes);
router.use('/admin/users', adminUserRoutes);
router.use('/shows', showRoutes);

// S3 Storage routes (new)
router.use('/files', fileRoutes);
router.use('/admin/migration', migrationRoutes);

// Базовый маршрут API
router.get('/', (req, res) => {
  res.json({ message: 'Добро пожаловать в API!' });
});

module.exports = router;