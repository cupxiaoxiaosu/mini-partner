const { Router } = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');
const AccountService = require('../utils/AccountService');
const resWrapper = require('../utils/resWrapper');
const { findByIdOrThrow, buildWhereClause, buildUpdateData } = require('../helpers/common.helper');
const UserHelper = require('../helpers/user.helper');
const getUser = require('../models/User');
const getPartner = require('../models/Partner');
const getRole = require('../models/Role');

const userRoutes = Router();

// 所有用户路由需要认证
userRoutes.use(authenticateToken);

// 获取用户列表（根据 partnerId 筛选）
userRoutes.get('/', resWrapper(async (req, res) => {
  const User = getUser();
  const where = buildWhereClause(req.query, ['partnerId']);
  
  // 处理 partnerId 字段名映射
  if (where.partnerId) {
    where.partner_id = where.partnerId;
    delete where.partnerId;
  }
  
  return await User.findAll({
    where,
    order: [['created_at', 'DESC']]
  });
}));

// 创建用户
userRoutes.post('/', requireRole('keycloak_user', 'partner_admin'), resWrapper(async (req, res) => {
  const { username, password, email, full_name, partner_id } = req.body;
  
  if (!username || !password) {
    throw new AppError('Username and password are required', 400);
  }
  
  // 1. 添加到 AccountService (db.json)，获取生成的 id
  const newAccount = AccountService.addAccount('vidaaaccout', {
    username,
    password,
    email,
    full_name,
    roles: []
  });
  
  // 2. 同步到数据库 local_users 表，使用 AccountService 返回的 id
  const User = getUser();
  const Partner = getPartner();
  
  // 验证 partner_id 是否存在（如果提供了）
  await UserHelper.validatePartner(Partner, partner_id);
  
  // 创建用户到数据库，使用 AccountService 返回的 id
  console.log('newAccount', newAccount)
  const newUser = await User.create({
    id: newAccount.id, // 使用 AccountService 生成的 id
    username,
    email: email || null,
    full_name: full_name || null,
    partner_id: partner_id || null,
    roles: [], // 新用户默认没有角色
    status: 'active'
  });
  
  // 返回创建的用户信息（使用 AccountService 的 id）
  return {
    id: newAccount.id, // 使用 AccountService 生成的 id
    username: newUser.username,
    email: newUser.email,
    full_name: newUser.full_name,
    partner_id: partner_id || null,
    roles: newUser.roles || []
  };
}));

// 获取用户详情
userRoutes.get('/:id', resWrapper(async (req, res) => {
  const User = getUser();
  const user = await findByIdOrThrow(User, req.params.id, 'User');
  return user.toJSON();
}));

// 更新用户
userRoutes.put('/:id', resWrapper(async (req, res) => {
  const User = getUser();
  const Role = getRole();
  const { roles } = req.body;
  
  const user = await findByIdOrThrow(User, req.params.id, 'User');
  
  // 构建更新数据对象，只包含提供的字段
  const updateData = buildUpdateData(req.body, ['email', 'full_name']);
  
  // 如果请求中包含 roles 字段，验证并处理角色
  if (roles !== undefined) {
    updateData.roles = await UserHelper.validateAndProcessRoles(roles, Role);
  }
  
  // 如果有更新数据，执行更新
  if (Object.keys(updateData).length > 0) {
    await user.update(updateData);
  }
  
  // 更新 AccountService (db.json) - 仅用于账号服务，不包含角色
  const accountUpdateData = buildUpdateData(req.body, ['email', 'full_name', 'password']);
  
  if (Object.keys(accountUpdateData).length > 0) {
    AccountService.updateAccount('vidaaaccout', user.username, accountUpdateData);
  }
  
  // 重新加载用户数据
  await user.reload();
  
  return user.toJSON();
}));

// 删除用户
userRoutes.delete('/:id', requireRole('keycloak_user', 'partner_admin'), resWrapper(async (req, res) => {
  const User = getUser();
  const user = await findByIdOrThrow(User, req.params.id, 'User');
  
  const username = user.username;
  
  // 删除数据库中的用户
  await user.destroy();
  
  // 从 AccountService (db.json) 删除用户
  try {
    AccountService.deleteAccount('vidaaaccout', username);
  } catch (accountError) {
    // 如果 db.json 删除失败，记录警告但不阻止删除
    console.warn(`Failed to delete user from db.json: ${accountError.message}`);
  }
  
  return null;
}));


module.exports = { userRoutes };


