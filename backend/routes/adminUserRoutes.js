const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  banUser,
  unbanUser,
  deleteUser,
  changeUserRole,
  getUserStats
} = require('../controllers/adminUserController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');

// Все маршруты требуют аутентификации и прав администратора
router.use(authenticateToken);
router.use(requireAdmin);

// Получить всех пользователей
router.get('/', getAllUsers);

// Получить статистику пользователей
router.get('/stats', getUserStats);

// Забанить пользователя
router.post('/:userId/ban', banUser);

// Разбанить пользователя
router.post('/:userId/unban', unbanUser);

// Удалить пользователя
router.delete('/:userId', deleteUser);

// Изменить роль пользователя
router.patch('/:userId/role', changeUserRole);

module.exports = router;