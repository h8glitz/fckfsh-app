const express = require('express');
const router = express.Router();
const migrationController = require('../controllers/migrationController');
const authMiddleware = require('../middlewares/authMiddleware');
const { requireAdmin } = require('../middlewares/roleMiddleware');

// All migration routes require admin authentication
router.use(authMiddleware);
router.use(requireAdmin);

// Start migration
router.post('/start', migrationController.startMigration);

// Pause migration
router.post('/pause', migrationController.pauseMigration);

// Get migration status
router.get('/status', migrationController.getMigrationStatus);

// Get migration logs
router.get('/logs', migrationController.getMigrationLogs);

// Retry failed files
router.post('/retry-failed', migrationController.retryFailedMigration);

module.exports = router;

