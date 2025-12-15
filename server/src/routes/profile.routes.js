const { Router } = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const resWrapper = require('../utils/resWrapper');

const profileRoutes = Router();

// 所有个人资料路由需要认证
profileRoutes.use(authenticateToken);

profileRoutes.get('/', resWrapper(async (_req, _res) => {
  // TODO: 实现获取个人信息
  return { message: 'Get profile endpoint - to be implemented' };
}));

profileRoutes.put('/', requireRole('partner_user'), resWrapper(async (_req, _res) => {
  // TODO: 实现更新个人信息（透传给Account Server）
  return { message: 'Update profile endpoint - to be implemented' };
}));

profileRoutes.put('/password', requireRole('partner_user'), resWrapper(async (_req, _res) => {
  // TODO: 实现修改密码（透传给Account Server）
  return { message: 'Change password endpoint - to be implemented' };
}));

module.exports = { profileRoutes };

