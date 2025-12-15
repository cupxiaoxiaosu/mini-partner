const { AppError } = require('../middleware/errorHandler');
const { Op } = require('sequelize');

/**
 * Partner相关的工具函数
 */
const PartnerHelper = {
  /**
   * 验证Partner code格式
   * @param {string} code - Partner code
   * @throws {AppError} 如果格式不正确
   */
  validateCode(code) {
    if (code !== undefined && !/^[a-zA-Z0-9-_]+$/.test(code)) {
      throw new AppError('Code must contain only letters, numbers, hyphens and underscores', 400);
    }
  },

  /**
   * 验证Partner status
   * @param {string} status - Partner status
   * @throws {AppError} 如果status不正确
   */
  validateStatus(status) {
    if (status !== undefined && !['active', 'inactive'].includes(status)) {
      throw new AppError('Status must be active or inactive', 400);
    }
  },

  /**
   * 检查Partner code是否唯一
   * @param {Object} PartnerModel - Partner模型实例
   * @param {string} code - Partner code
   * @param {number} excludeId - 排除的ID（用于更新时检查）
   * @throws {AppError} 如果code已存在
   */
  async checkCodeUnique(PartnerModel, code, excludeId = null) {
    const where = { code };
    if (excludeId) {
      where.id = { [Op.ne]: excludeId };
    }
    const existing = await PartnerModel.findOne({ where });
    if (existing) {
      throw new AppError('Partner code already exists', 409);
    }
  },
};

module.exports = PartnerHelper;

