const { AppError } = require('../middleware/errorHandler');
const { Op } = require('sequelize');

/**
 * 查找资源或抛出404错误
 * @param {Object} Model - Sequelize模型实例
 * @param {string|number} id - 资源ID
 * @param {string} resourceName - 资源名称（用于错误消息）
 * @returns {Promise<Object>} 找到的资源实例
 * @throws {AppError} 如果资源不存在
 */
async function findByIdOrThrow(Model, id, resourceName = 'Resource') {
  const resource = await Model.findByPk(id);
  if (!resource) {
    throw new AppError(`${resourceName} not found`, 404);
  }
  return resource;
}

/**
 * 构建查询条件对象
 * @param {Object} query - 请求查询参数
 * @param {Array<string>} allowedFields - 允许的查询字段
 * @returns {Object} Sequelize where条件对象
 */
function buildWhereClause(query, allowedFields = []) {
  const where = {};
  allowedFields.forEach(field => {
    if (query[field] !== undefined) {
      where[field] = query[field];
    }
  });
  return where;
}

/**
 * 构建更新数据对象，只包含提供的字段
 * @param {Object} body - 请求体
 * @param {Array<string>} allowedFields - 允许更新的字段
 * @returns {Object} 更新数据对象
 */
function buildUpdateData(body, allowedFields = []) {
  return Object.fromEntries(
    allowedFields
      .filter(field => body[field] !== undefined)
      .map(field => [field, body[field]])
  );
}

/**
 * 检查字段值是否唯一
 * @param {Object} Model - Sequelize模型实例
 * @param {string} field - 字段名
 * @param {*} value - 字段值
 * @param {string|number} excludeId - 排除的ID（用于更新时检查）
 * @returns {Promise<boolean>} 如果唯一返回true，否则返回false
 */
async function checkUnique(Model, field, value, excludeId = null) {
  const where = { [field]: value };
  if (excludeId) {
    where.id = { [Op.ne]: excludeId };
  }
  const existing = await Model.findOne({ where });
  return !existing;
}

/**
 * 验证必填字段
 * @param {Object} data - 数据对象
 * @param {Array<string>} requiredFields - 必填字段数组
 * @throws {AppError} 如果缺少必填字段
 */
function validateRequired(data, requiredFields) {
  const missing = requiredFields.filter(field => !data[field]);
  if (missing.length > 0) {
    throw new AppError(`${missing.join(', ')} are required`, 400);
  }
}

/**
 * 验证字段值是否在允许的列表中
 * @param {*} value - 要验证的值
 * @param {Array} allowedValues - 允许的值列表
 * @param {string} fieldName - 字段名称（用于错误消息）
 * @throws {AppError} 如果值不在允许列表中
 */
function validateEnum(value, allowedValues, fieldName = 'Field') {
  if (value !== undefined && !allowedValues.includes(value)) {
    throw new AppError(`${fieldName} must be one of: ${allowedValues.join(', ')}`, 400);
  }
}

/**
 * 验证字符串格式（正则表达式）
 * @param {string} value - 要验证的值
 * @param {RegExp} pattern - 正则表达式
 * @param {string} errorMessage - 错误消息
 * @throws {AppError} 如果格式不匹配
 */
function validateFormat(value, pattern, errorMessage) {
  if (value !== undefined && !pattern.test(value)) {
    throw new AppError(errorMessage, 400);
  }
}

module.exports = {
  findByIdOrThrow,
  buildWhereClause,
  buildUpdateData,
  checkUnique,
  validateRequired,
  validateEnum,
  validateFormat,
};

