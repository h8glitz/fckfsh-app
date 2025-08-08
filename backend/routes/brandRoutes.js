const express = require('express');
const router = express.Router();
const optionalAuthMiddleware = require('../middlewares/optionalAuthMiddleware');
const brandController = require('../controllers/brandController');
const authMiddleware = require('../middlewares/authMiddleware');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

// Получение всех брендов
router.get('/', optionalAuthMiddleware, brandController.getAllBrands);

// Получение брендов пользователя
router.get('/user', authMiddleware, brandController.getUserBrands);

// Получение бренда по ID
router.get('/:id', brandController.getBrandById);

// Создание бренда (требует аутентификацию)
router.post('/', authMiddleware, uploadMiddleware.single('logo'), brandController.createBrand);

// Обновление бренда (требует аутентификацию)
router.put('/:id', authMiddleware, uploadMiddleware.single('logo'), brandController.updateBrand);

// Удаление бренда (требует аутентификацию)
router.delete('/:id', authMiddleware, brandController.deleteBrand);

// Приглашение пользователя в бренд (требует аутентификацию)
router.post('/invite', authMiddleware, brandController.inviteUser);

// Принятие приглашения в бренд (требует аутентификацию)
router.post('/invite/:inviteId/accept', authMiddleware, brandController.acceptInvite);

// Отклонение приглашения в бренд (требует аутентификацию)
router.post('/invite/:inviteId/reject', authMiddleware, brandController.rejectInvite);

// Одобрение заявки руководителем бренда
router.post('/invite/:inviteId/approve', authMiddleware, brandController.approveMemberRequest);

// Отклонение заявки руководителем бренда
router.post('/invite/:inviteId/reject-request', authMiddleware, brandController.rejectMemberRequest);

// Выход из бренда (требует аутентификацию)
router.post('/:brandId/leave', authMiddleware, brandController.leaveBrand);

// Изменение роли участника бренда (требует аутентификацию)
router.put('/member/:memberId/role', authMiddleware, brandController.changeMemberRole);
router.delete('/member/:memberId', authMiddleware, brandController.removeMember);

// Повышение статистики бренда (требует аутентификацию)
router.post('/:brandId/improve-stat', authMiddleware, brandController.improveBrandStat);

// Получение статистики бренда
router.get('/:brandId/stats', brandController.getBrandStats);

// Отправка заявки на вступление в бренд
router.post('/join-request', authMiddleware, brandController.joinBrandRequest);

// Получение всех заявок для бренда
router.get('/:brandId/invites', authMiddleware, brandController.getBrandInvites);

// Генерация реферальной ссылки
router.post('/:brandId/referral/generate', authMiddleware, brandController.generateReferralLink);

// Обработка реферальной ссылки
router.post('/referral/process', authMiddleware, brandController.processReferralLink);

// Проверка статуса заявки на вступление в бренд
router.get('/request-status/:brandId', authMiddleware, brandController.checkRequestStatus);

module.exports = router; 