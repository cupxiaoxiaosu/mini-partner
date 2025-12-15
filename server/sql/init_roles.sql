-- 角色数据初始化脚本
-- 如果角色已存在则更新描述，如果不存在则创建

USE partner_db;

-- 初始化partner-admin角色
INSERT INTO roles (id, name, description) VALUES
    ('550e8400-e29b-41d4-a716-446655440001', 'partner-admin', 'Partner管理员，可以管理当前Partner的用户和分配角色')
ON DUPLICATE KEY UPDATE 
    description = VALUES(description),
    updated_at = CURRENT_TIMESTAMP;

-- 初始化partner-user角色
INSERT INTO roles (id, name, description) VALUES
    ('550e8400-e29b-41d4-a716-446655440002', 'partner-user', 'Partner普通用户，可以管理个人信息和修改密码')
ON DUPLICATE KEY UPDATE 
    description = VALUES(description),
    updated_at = CURRENT_TIMESTAMP;

-- 显示初始化结果
SELECT 'Roles initialized successfully!' AS message;
SELECT id, name, description, created_at FROM roles ORDER BY created_at;
