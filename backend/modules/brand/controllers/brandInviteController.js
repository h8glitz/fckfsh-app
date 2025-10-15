/**
 * Brand Invite Controller - Invitation and join request operations
 * Handles HTTP requests for brand invitations and join requests
 */

const BrandInviteService = require('../services/BrandInviteService');

/**
 * Invite user to brand (admin invites user)
 * POST /brands/invite
 */
exports.inviteUser = async (req, res, next) => {
  try {
    const { brandId, userId, role } = req.body;
    const invite = await BrandInviteService.inviteUser(
      brandId,
      userId,
      req.user.id,
      role
    );
    res.status(201).json({ 
      message: 'Приглашение успешно отправлено', 
      invite 
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Accept invite (user accepts admin's invitation)
 * POST /brands/invite/:inviteId/accept
 */
exports.acceptInvite = async (req, res, next) => {
  try {
    const brand = await BrandInviteService.acceptInvite(
      req.params.inviteId,
      req.user.id
    );
    res.status(200).json({ 
      message: 'Приглашение принято', 
      brand 
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reject invite (user rejects admin's invitation)
 * POST /brands/invite/:inviteId/reject
 */
exports.rejectInvite = async (req, res, next) => {
  try {
    await BrandInviteService.rejectInvite(
      req.params.inviteId,
      req.user.id
    );
    res.status(200).json({ 
      message: 'Приглашение отклонено' 
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Send join request (user requests to join brand)
 * POST /brands/join-request
 */
exports.joinBrandRequest = async (req, res, next) => {
  try {
    const invite = await BrandInviteService.joinBrandRequest(
      req.body.brandId,
      req.user.id
    );
    res.status(201).json({ 
      message: 'Заявка на вступление успешно отправлена', 
      invite 
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Approve member request (admin approves user's join request)
 * POST /brands/invite/:inviteId/approve
 */
exports.approveMemberRequest = async (req, res, next) => {
  try {
    await BrandInviteService.approveMemberRequest(
      req.params.inviteId,
      req.user.id
    );
    res.status(200).json({ 
      message: 'Заявка одобрена, пользователь добавлен в бренд' 
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reject member request (admin rejects user's join request)
 * POST /brands/invite/:inviteId/reject-request
 */
exports.rejectMemberRequest = async (req, res, next) => {
  try {
    await BrandInviteService.rejectMemberRequest(
      req.params.inviteId,
      req.user.id
    );
    res.status(200).json({ 
      message: 'Заявка отклонена' 
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get brand invites
 * GET /brands/:brandId/invites
 */
exports.getBrandInvites = async (req, res, next) => {
  try {
    const invites = await BrandInviteService.getBrandInvites(
      req.params.brandId,
      req.user.id
    );
    res.status(200).json(invites);
  } catch (error) {
    next(error);
  }
};

/**
 * Check request status
 * GET /brands/request-status/:brandId
 */
exports.checkRequestStatus = async (req, res, next) => {
  try {
    const status = await BrandInviteService.checkRequestStatus(
      req.user.id,
      req.params.brandId
    );
    res.status(200).json(status);
  } catch (error) {
    next(error);
  }
};

