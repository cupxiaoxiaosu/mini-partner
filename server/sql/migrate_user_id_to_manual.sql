-- 迁移脚本：将 local_users 表的 id 从 AUTO_INCREMENT 改为手动指定
-- 使数据库 user 表的 id 与 AccountService (db.json) 的 id 保持同步
-- 注意：此迁移会删除所有现有数据，请谨慎使用！

-- ============================================
-- 迁移 local_users 表
-- ============================================

-- 1. 删除外键约束（如果存在）
-- 注意：DROP TABLE 会自动删除外键约束，但为了安全起见，先删除
SET @dbname = DATABASE();
SET @tablename = 'local_users';
SET @constraintname = 'local_users_ibfk_1';
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
    WHERE
      (TABLE_SCHEMA = @dbname)
      AND (TABLE_NAME = @tablename)
      AND (CONSTRAINT_NAME = @constraintname)
      AND (CONSTRAINT_TYPE = 'FOREIGN KEY')
  ) > 0,
  CONCAT('ALTER TABLE ', @tablename, ' DROP FOREIGN KEY ', @constraintname, ';'),
  'SELECT 1'
));
PREPARE stmt FROM @preparedStatement;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- 2. 删除 local_users 表（会删除所有数据）
DROP TABLE IF EXISTS local_users;

-- 3. 重新创建 local_users 表（id 不使用 AUTO_INCREMENT）
CREATE TABLE local_users (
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

-- ============================================
-- 验证迁移结果
-- ============================================

SELECT 'Migration completed!' AS message;
SELECT 'Local_users table structure:' AS info;
DESCRIBE local_users;

