const { DataTypes } = require('sequelize');
const { getSequelize } = require('../config/sequelize');

// 延迟获取 sequelize 实例，避免在模块加载时初始化
function getPartnerModel() {
  const sequelize = getSequelize();
  
  return sequelize.define('Partner', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING(200),
      allowNull: false,
      comment: 'Partner名称'
    },
    code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: 'Partner代码'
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
    tableName: 'partners',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    underscored: false
  });
}

// 延迟初始化模型
let Partner = null;

function getPartner() {
  if (!Partner) {
    Partner = getPartnerModel();
  }
  return Partner;
}

module.exports = getPartner;

