const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/sequelize');

// 延迟获取 sequelize 实例，避免在模块加载时初始化
function getUserModel() {
  const sequelize = getSequelize();
  
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false
      // 注意：不使用 autoIncrement，id 由 AccountService 生成
    },
    username: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      comment: '用户名'
    },
    email: {
      type: DataTypes.STRING(200),
      allowNull: true,
      comment: '邮箱地址'
    },
    full_name: {
      type: DataTypes.STRING(200),
      allowNull: true,
      comment: '全名'
    },
    partner_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '关联的Partner ID'
    },
    roles: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
      comment: '用户角色列表，存储角色名称数组',
      get() {
        const value = this.getDataValue('roles');
        // 如果 roles 是字符串，解析为数组；如果是数组，直接返回
        if (typeof value === 'string') {
          try {
            return JSON.parse(value);
          } catch (e) {
            return [];
          }
        }
        return Array.isArray(value) ? value : [];
      },
      set(value) {
        // 确保存储的是 JSON 字符串
        this.setDataValue('roles', Array.isArray(value) ? value : []);
      }
    },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'active',
      comment: '状态: active/inactive'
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
    tableName: 'local_users',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false
  });
  
  return User;
}

// 延迟初始化模型
let User = null;

function getUser() {
  if (!User) {
    User = getUserModel();
  }
  return User;
}

module.exports = getUser;

