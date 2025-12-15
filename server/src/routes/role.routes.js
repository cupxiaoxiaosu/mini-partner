const { Router } = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');
const resWrapper = require('../utils/resWrapper');
const { findByIdOrThrow, buildUpdateData } = require('../helpers/common.helper');
const RoleHelper = require('../helpers/role.helper');
const getRole = require('../models/Role');

const roleRoutes = Router();

// 所有角色路由需要认证
roleRoutes.use(authenticateToken);

// 所有角色路由需要keycloak_admin角色
roleRoutes.use(requireRole('keycloak_admin'));

// 获取角色列表
roleRoutes.get('/', resWrapper(async (req, res) => {
  const Role = getRole();
  return await Role.findAll({
    order: [['created_at', 'DESC']]
  });
}));

// 创建角色
roleRoutes.post('/', resWrapper(async (req, res) => {
  const Role = getRole();
  const { name, description } = req.body;

  if (!name) {
    throw new AppError('Role name is required', 400);
  }

  // 检查角色名称唯一性
  await RoleHelper.checkNameUnique(Role, name);

  return await Role.create({
    name,
    description: description || null
  });
}));

// 更新角色
roleRoutes.put('/:id', resWrapper(async (req, res) => {
  const Role = getRole();
  const role = await findByIdOrThrow(Role, req.params.id, 'Role');
  
  const updateData = buildUpdateData(req.body, ['name', 'description']);
  
  if (Object.keys(updateData).length === 0) {
    throw new AppError('No fields to update', 400);
  }

  // 如果更新名称，检查唯一性
  if (updateData.name && updateData.name !== role.name) {
    await RoleHelper.checkNameUnique(Role, updateData.name, req.params.id);
  }

  // 更新角色
  Object.assign(role, updateData);
  await role.save();

  return role;
}));

// 删除角色
roleRoutes.delete('/:id', resWrapper(async (req, res) => {
  const Role = getRole();
  const role = await findByIdOrThrow(Role, req.params.id, 'Role');

  // 检查角色是否被使用
  const getUser = require('../models/User');
  const User = getUser();
  await RoleHelper.checkRoleInUse(User, role.name);

  await role.destroy();
  return null;
}));

module.exports = { roleRoutes };

