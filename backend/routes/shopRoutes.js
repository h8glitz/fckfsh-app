const express = require('express');
const router = express.Router();
const { getShopItems, getShopStatus } = require('../controllers/shopController');

router.get('/items', getShopItems);
router.get('/status', getShopStatus);

module.exports = router;