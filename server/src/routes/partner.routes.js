const { Router } = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const resWrapper = require('../utils/resWrapper');
const { findByIdOrThrow, buildWhereClause, buildUpdateData } = require('../helpers/common.helper');
const PartnerHelper = require('../helpers/partner.helper');
const UserHelper = require('../helpers/user.helper');
const getPartner = require('../models/Partner');
const getUser = require('../models/User');

const partnerRoutes = Router();

// 所有Partner路由需要认证
partnerRoutes.use(authenticateToken);

// 获取Partner列表
partnerRoutes.get('/', resWrapper(async (req, res) => {
  const Partner = getPartner();
  const where = buildWhereClause(req.query, ['status']);
  
  return await Partner.findAll({
    where,
    order: [['created_at', 'DESC']]
  });
}));

// 获取Partner详情
partnerRoutes.get('/:id', resWrapper(async (req, res) => {
  const Partner = getPartner();
  return await findByIdOrThrow(Partner, req.params.id, 'Partner');
}));

// 创建Partner（只有 keycloak_user 可以创建）
partnerRoutes.post('/', requireRole('keycloak_user'), resWrapper(async (req, res) => {
  const Partner = getPartner();
  const { name, code, status = 'active' } = req.body;
  
  // 验证必填字段
  if (!name || !code) {
    throw new AppError('Name and code are required', 400);
  }
  
  // 验证格式和值
  PartnerHelper.validateCode(code);
  PartnerHelper.validateStatus(status);
  
  // 检查code唯一性
  await PartnerHelper.checkCodeUnique(Partner, code);
  
  // 创建Partner
  return await Partner.create({ name, code, status });
}));

// 更新Partner（只有 keycloak_user 可以更新）
partnerRoutes.put('/:id', requireRole('keycloak_user'), resWrapper(async (req, res) => {
  const Partner = getPartner();
  const partner = await findByIdOrThrow(Partner, req.params.id, 'Partner');
  
  // 构建更新数据
  const updateData = buildUpdateData(req.body, ['name', 'code', 'status']);
  
  if (Object.keys(updateData).length === 0) {
    throw new AppError('No fields to update', 400);
  }
  
  // 验证code格式（如果提供）
  if (updateData.code !== undefined) {
    PartnerHelper.validateCode(updateData.code);
    await PartnerHelper.checkCodeUnique(Partner, updateData.code, req.params.id);
  }
  
  // 验证status（如果提供）
  if (updateData.status !== undefined) {
    PartnerHelper.validateStatus(updateData.status);
  }
  
  // 更新Partner
  await partner.update(updateData);
  await partner.reload();
  
  return partner;
}));

// 删除Partner（只有 keycloak_user 可以删除）
partnerRoutes.delete('/:id', requireRole('keycloak_user'), resWrapper(async (req, res) => {
  const Partner = getPartner();
  const User = getUser();
  
  const partner = await findByIdOrThrow(Partner, req.params.id, 'Partner');
  
  // 检查是否有关联用户
  await UserHelper.checkPartnerHasUsers(User, req.params.id);
  
  // 删除Partner
  await partner.destroy();
  
  return null;
}));

module.exports = { partnerRoutes };

