-- Partner管理系统数据库初始化脚本
-- 数据库: MySQL
-- 字符集: utf8mb4
-- 注意: CREATE DATABASE和USE语句会在代码中处理，这里只包含表创建和数据初始化

-- 1. 创建roles表（角色表）
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT '角色ID（自增）',
    name VARCHAR(100) NOT NULL UNIQUE COMMENT '角色名称',
    description TEXT COMMENT '角色描述',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_roles_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='角色表';

-- 2. 创建partners表（Partner表）
CREATE TABLE IF NOT EXISTS partners (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Partner ID（自增）',
    name VARCHAR(200) NOT NULL COMMENT 'Partner名称',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Partner代码',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态: active/inactive',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_partners_code (code),
    INDEX idx_partners_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partner表';

-- 3. 创建local_users表（本地用户表）
-- 注意：id 不使用 AUTO_INCREMENT，由 AccountService 生成，保持与 db.json 同步
CREATE TABLE IF NOT EXISTS local_users (
    id INT PRIMARY KEY COMMENT '用户ID（由 AccountService 生成）',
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

-- 5. 初始化角色数据（如果不存在则创建）
INSERT INTO roles (name, description) 
SELECT 'partner-admin', 'Partner管理员，可以管理当前Partner的用户和分配角色'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'partner-admin');

INSERT INTO roles (name, description) 
SELECT 'partner-user', 'Partner普通用户，可以管理个人信息和修改密码'
WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'partner-user');

-- 显示初始化结果
SELECT 'Database initialized successfully!' AS message;
SELECT 'Roles created:' AS info;
SELECT id, name, description FROM roles;
