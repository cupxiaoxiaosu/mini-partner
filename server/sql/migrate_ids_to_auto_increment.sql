-- 迁移脚本：将 roles 和 local_users 表的 ID 从 CHAR(36) UUID 改为 INT 自增
-- 注意：此迁移会删除所有现有数据，请谨慎使用
-- 如果数据库中有重要数据，请先备份！

-- ============================================
-- 1. 迁移 roles 表
-- ============================================

-- 1.1 删除 roles 表（会删除所有数据）
DROP TABLE IF EXISTS roles;

-- 1.2 重新创建 roles 表（ID 为自增 INT）
CREATE TABLE roles (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '角色ID（自增）',
    name VARCHAR(100) NOT NULL UNIQUE COMMENT '角色名称',
    description TEXT COMMENT '角色描述',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_roles_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- 1.3 重新初始化角色数据
INSERT INTO roles (name, description) VALUES
('partner-admin', 'Partner管理员，可以管理当前Partner的用户和分配角色'),
('partner-user', 'Partner普通用户，可以管理个人信息和修改密码');

-- ============================================
-- 2. 迁移 local_users 表
-- ============================================

-- 2.1 删除 local_users 表（会删除所有数据，包括外键约束）
-- 注意：DROP TABLE 会自动删除表上的所有外键约束
DROP TABLE IF EXISTS local_users;

-- 2.3 重新创建 local_users 表（ID 为自增 INT）
CREATE TABLE local_users (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID（自增）',
    username VARCHAR(100) NOT NULL UNIQUE COMMENT '用户名',
    email VARCHAR(200) COMMENT '邮箱地址',
    full_name VARCHAR(200) COMMENT '全名',
    partner_id INT COMMENT '关联的Partner ID',
    roles JSON DEFAULT (JSON_ARRAY()) COMMENT '用户角色列表，存储角色名称数组',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态: active/inactive',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_local_users_username (username),
    INDEX idx_local_users_partner_id (partner_id),
    INDEX idx_local_users_status (status),
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='本地用户表';

-- ============================================
-- 3. 验证迁移结果
-- ============================================

SELECT 'Migration completed!' AS message;
SELECT 'Roles table structure:' AS info;
DESCRIBE roles;
SELECT 'Local_users table structure:' AS info;
DESCRIBE local_users;
SELECT 'Initial roles:' AS info;
SELECT id, name, description FROM roles;

