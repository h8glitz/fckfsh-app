const express = require('express');
const router = express.Router();
const brandController = require('../controllers');
const shared = require('../../shared');
const { authMiddleware, uploadMiddleware, deduplicateMiddleware, validationMiddleware } = shared;
const { handleValidationErrors } = validationMiddleware;
const errorHandler = shared.utils.errorHandler;
const {
  validateCreateBrand,
  validateUpdateBrand,
  validateInviteUser,
  validateJoinRequest,
  validateChangeMemberRole,
  validateBrandId,
  validateInviteId,
} = require('../validation/brandValidation');

// ============================================================
// P0 SECURITY: Brand endpoints with validation (T014)
// ============================================================

// Получение всех брендов
router.get('/', brandController.getAllBrands);

// Получение брендов пользователя
router.get('/user', authMiddleware, brandController.getUserBrands);

// Изменение роли участника бренда (требует аутентификацию) - ВАЖНО: должно быть ДО роутов с /:id
router.put('/member/:memberId/role', 
  authMiddleware, 
  validateChangeMemberRole, 
  handleValidationErrors, 
  brandController.changeMemberRole,
);

router.delete('/member/:memberId', 
  authMiddleware, 
  validateChangeMemberRole, 
  handleValidationErrors, 
  brandController.removeMember,
);

// Получение бренда по ID
router.get('/:id', 
  validateBrandId, 
  handleValidationErrors, 
  brandController.getBrandById,
);

// Получение участников бренда
router.get('/:id/members', 
  validateBrandId, 
  handleValidationErrors, 
  brandController.getBrandMembers,
);

// Создание бренда (требует аутентификацию + защита от Cloudflare дублей)
router.post('/', 
  authMiddleware, 
  deduplicateMiddleware, 
  uploadMiddleware.single('logo'), 
  validateCreateBrand, 
  handleValidationErrors, 
  brandController.createBrand,
);

// Обновление бренда (требует аутентификацию)
router.put('/:id', 
  authMiddleware, 
  uploadMiddleware.single('logo'), 
  validateUpdateBrand, 
  handleValidationErrors, 
  brandController.updateBrand,
);

// Удаление бренда (требует аутентификацию)
router.delete('/:id', 
  authMiddleware, 
  validateBrandId, 
  handleValidationErrors, 
  brandController.deleteBrand,
);

// Приглашение пользователя в бренд (требует аутентификацию)
router.post('/invite', 
  authMiddleware, 
  validateInviteUser, 
  handleValidationErrors, 
  brandController.inviteUser,
);

// Принятие приглашения в бренд (требует аутентификацию)
router.post('/invite/:inviteId/accept', 
  authMiddleware, 
  validateInviteId, 
  handleValidationErrors, 
  brandController.acceptInvite,
);

// Отклонение приглашения в бренд (требует аутентификацию)
router.post('/invite/:inviteId/reject', 
  authMiddleware, 
  validateInviteId, 
  handleValidationErrors, 
  brandController.rejectInvite,
);

// Одобрение заявки руководителем бренда
router.post('/invite/:inviteId/approve', 
  authMiddleware, 
  validateInviteId, 
  handleValidationErrors, 
  brandController.approveMemberRequest,
);

// Отклонение заявки руководителем бренда
router.post('/invite/:inviteId/reject-request', 
  authMiddleware, 
  validateInviteId, 
  handleValidationErrors, 
  brandController.rejectMemberRequest,
);

// Получение статистики бренда
router.get('/:brandId/stats', 
  validateBrandId, 
  handleValidationErrors, 
  brandController.getBrandStats,
);

// Отправка заявки на вступление в бренд
router.post('/join-request', 
  authMiddleware, 
  deduplicateMiddleware, 
  validateJoinRequest, 
  handleValidationErrors, 
  brandController.joinBrandRequest,
);

// Получение всех заявок для бренда
router.get('/:brandId/invites', 
  authMiddleware, 
  validateBrandId, 
  handleValidationErrors, 
  brandController.getBrandInvites,
);

// Проверка статуса заявки на вступление в бренд
router.get('/request-status/:brandId', 
  authMiddleware, 
  validateBrandId, 
  handleValidationErrors, 
  brandController.checkRequestStatus,
);

// Error handler middleware (must be last)
router.use(errorHandler);

module.exports = router; 
