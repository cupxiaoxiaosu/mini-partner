const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/sequelize');

// 延迟获取 sequelize 实例，避免在模块加载时初始化
function getRoleModel() {
  const sequelize = getSequelize();
  
  return sequelize.define('Role', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    comment: '角色名称'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '角色描述'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: '创建时间'
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: '更新时间'
  }
}, {
  tableName: 'roles',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  underscored: false
  });
}

// 延迟初始化模型
let Role = null;

function getRole() {
  if (!Role) {
    Role = getRoleModel();
  }
  return Role;
}

module.exports = getRole;

