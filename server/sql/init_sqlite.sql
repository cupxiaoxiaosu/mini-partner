-- Partner管理系统数据库初始化脚本（SQLite版本）
-- 数据库: SQLite3
-- 注意: SQLite 语法与 MySQL 略有不同

-- 1. 创建roles表（角色表）
CREATE TABLE IF NOT EXISTS roles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);

-- 2. 创建partners表（Partner表）
CREATE TABLE IF NOT EXISTS partners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(200) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_partners_code ON partners(code);
CREATE INDEX IF NOT EXISTS idx_partners_status ON partners(status);

-- 3. 创建local_users表（本地用户表）
-- 注意：id 不使用 AUTOINCREMENT，由 AccountService 生成，保持与 db.json 同步
CREATE TABLE IF NOT EXISTS local_users (
    id INTEGER PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    email VARCHAR(200),
    full_name VARCHAR(200),
    partner_id INTEGER,
    roles TEXT DEFAULT '[]',
    status VARCHAR(20) NOT NULL DEFAULT 'active',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_local_users_username ON local_users(username);
CREATE INDEX IF NOT EXISTS idx_local_users_partner_id ON local_users(partner_id);
CREATE INDEX IF NOT EXISTS idx_local_users_status ON local_users(status);

-- 4. 初始化角色数据（如果不存在则创建）
INSERT OR IGNORE INTO roles (name, description) 
VALUES ('partner-admin', 'Partner管理员，可以管理当前Partner的用户和分配角色');

INSERT OR IGNORE INTO roles (name, description) 
VALUES ('partner-user', 'Partner普通用户，可以管理个人信息和修改密码');

INSERT OR IGNORE INTO roles (name, description) 
VALUES ('keycloak-admin', 'Keycloak超级管理员，可以管理所有Partner和角色');

INSERT OR IGNORE INTO roles (name, description) 
VALUES ('keycloak-user', 'Keycloak管理员，可以管理Partner和用户');

