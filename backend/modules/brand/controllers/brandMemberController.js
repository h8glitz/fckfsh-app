/**
 * Brand Member Controller - Member management operations
 * Handles HTTP requests for brand member operations
 */

const BrandMemberService = require('../services/BrandMemberService');

/**
 * Get brand members
 * GET /brands/:id/members
 */
exports.getBrandMembers = async (req, res, next) => {
  try {
    const members = await BrandMemberService.getBrandMembers(req.params.id);
    res.status(200).json(members);
  } catch (error) {
    next(error);
  }
};

/**
 * Change member role
 * PUT /brands/member/:memberId/role
 */
exports.changeMemberRole = async (req, res, next) => {
  try {
    const member = await BrandMemberService.changeMemberRole(
      req.params.memberId,
      req.body.role,
      req.user.id
    );
    res.status(200).json({
      message: 'Роль участника успешно изменена',
      member
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Remove member from brand
 * DELETE /brands/member/:memberId
 */
exports.removeMember = async (req, res, next) => {
  try {
    const removedMember = await BrandMemberService.removeMember(
      req.params.memberId,
      req.user.id
    );
    res.status(200).json({
      message: 'Участник успешно удален из бренда',
      removedMember
    });
  } catch (error) {
    next(error);
  }
};

