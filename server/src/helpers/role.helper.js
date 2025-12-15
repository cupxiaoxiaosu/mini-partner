const { AppError } = require('../middleware/errorHandler');
const { Op } = require('sequelize');

/**
 * Role相关的工具函数
 */
const RoleHelper = {
  /**
   * 检查角色名称是否唯一
   * @param {Object} RoleModel - Role模型实例
   * @param {string} name - 角色名称
   * @param {number} excludeId - 排除的ID（用于更新时检查）
   * @throws {AppError} 如果角色名称已存在
   */
  async checkNameUnique(RoleModel, name, excludeId = null) {
    const where = { name };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const existing = await RoleModel.findOne({ where });
    if (existing) {
      throw new AppError('Role name already exists', 409);
    }
  },

  /**
   * 检查角色是否被用户使用
   * @param {Object} UserModel - User模型实例
   * @param {string} roleName - 角色名称
   * @throws {AppError} 如果角色被用户使用
   */
  async checkRoleInUse(UserModel, roleName) {
    const { getSequelize } = require('../config/sequelize');
    const sequelize = getSequelize();
    const usersWithRole = await UserModel.findAll({
      where: sequelize.where(
        sequelize.fn('JSON_CONTAINS', sequelize.col('roles'), JSON.stringify(roleName)),
        true
      ),
      limit: 1
    });

    if (usersWithRole.length > 0) {
      throw new AppError('Cannot delete role with associated users', 409);
    }
  },
};

module.exports = RoleHelper;

