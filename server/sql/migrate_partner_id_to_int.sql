-- 迁移脚本：将 partners 表的 ID 从 CHAR(36) UUID 改为 INT 自增
-- 将 local_users.partner_id 从 CHAR(36) 改为 INT
-- 注意：此迁移会删除所有现有数据，请谨慎使用

-- 1. 删除外键约束
ALTER TABLE local_users DROP FOREIGN KEY IF EXISTS local_users_ibfk_1;

-- 2. 删除 partners 表（会删除所有数据）
DROP TABLE IF EXISTS partners;

-- 3. 重新创建 partners 表（ID 为自增 INT）
CREATE TABLE partners (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Partner ID（自增）',
    name VARCHAR(200) NOT NULL COMMENT 'Partner名称',
    code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Partner代码',
    status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态: active/inactive',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX idx_partners_code (code),
    INDEX idx_partners_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partner表';

-- 4. 修改 local_users.partner_id 字段类型
ALTER TABLE local_users MODIFY COLUMN partner_id INT COMMENT '关联的Partner ID';

-- 5. 重新添加外键约束
ALTER TABLE local_users 
ADD CONSTRAINT local_users_ibfk_1 
FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE SET NULL;

-- 6. 验证迁移结果
SELECT 'Migration completed!' AS message;
DESCRIBE partners;
DESCRIBE local_users;

