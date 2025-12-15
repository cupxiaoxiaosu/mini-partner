const { AppError } = require('../middleware/errorHandler');

/**
 * User相关的工具函数
 */
const UserHelper = {
  /**
   * 验证Partner是否存在
   * @param {Object} PartnerModel - Partner模型实例
   * @param {number} partnerId - Partner ID
   * @throws {AppError} 如果Partner不存在
   */
  async validatePartner(PartnerModel, partnerId) {
    if (partnerId) {
      const partner = await PartnerModel.findByPk(partnerId);
      if (!partner) {
        throw new AppError('Partner not found', 404);
      }
    }
  },

  /**
   * 检查Partner是否有关联用户
   * @param {Object} UserModel - User模型实例
   * @param {number} partnerId - Partner ID
   * @throws {AppError} 如果Partner有关联用户
   */
  async checkPartnerHasUsers(UserModel, partnerId) {
    const userWithPartner = await UserModel.findOne({
      where: { partner_id: partnerId },
      limit: 1
    });

    if (userWithPartner) {
      throw new AppError('Cannot delete partner with associated users', 409);
    }
  },

  /**
   * 验证并处理角色数组
   * @param {Array} roles - 角色名称数组
   * @param {Function} RoleModel - Role 模型实例
   * @returns {Promise<Array>} 验证并去重后的角色数组（空数组表示清空所有角色）
   * @throws {AppError} 如果角色格式错误（400）或角色不存在（404）
   */
  async validateAndProcessRoles(roles, RoleModel) {
    // 类型验证：确保 roles 是数组类型
    if (!Array.isArray(roles)) {
      throw new AppError('Roles must be an array', 400);
    }
    
    // 空数组处理：直接返回空数组（表示清空所有角色）
    if (roles.length === 0) {
      return [];
    }
    
    // 去重处理：移除重复的角色名称，避免重复查询和存储
    const uniqueRoles = [...new Set(roles)];
    
    // 批量查询：一次性查询所有角色是否存在（使用 IN 查询提高性能）
    const existingRoles = await RoleModel.findAll({
      where: { name: uniqueRoles },
      attributes: ['name'] // 只查询 name 字段，减少数据传输量
    });
    
    // 验证完整性：检查所有请求的角色是否都存在
    const foundRoleNames = new Set(existingRoles.map(r => r.name));
    const missingRoles = uniqueRoles.filter(name => !foundRoleNames.has(name));
    
    // 错误处理：如果有不存在的角色，抛出详细的错误信息
    if (missingRoles.length > 0) {
      throw new AppError(
        `Roles not found: ${missingRoles.join(', ')}. Please ensure all role names exist in the system.`,
        404
      );
    }
    
    // 返回去重后的角色数组
    return uniqueRoles;
  },
};

module.exports = UserHelper;

