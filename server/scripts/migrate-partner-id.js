/**
 * 迁移脚本：将 partners 表的 ID 从 CHAR(36) UUID 改为 INT 自增
 * 运行方式: node scripts/migrate-partner-id.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function runMigration() {
  let connection;
  
  try {
    // 读取数据库配置
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      throw new Error('DATABASE_URL is not defined in .env file');
    }

    // 解析数据库URL
    const url = new URL(dbUrl);
    const config = {
      host: url.hostname,
      port: parseInt(url.port) || 3306,
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
      multipleStatements: true // 允许执行多条SQL语句
    };

    console.log('Connecting to database...');
    connection = await mysql.createConnection(config);
    console.log('Connected successfully!');

    // 读取迁移SQL文件
    const sqlFile = path.join(__dirname, '../sql/migrate_partner_id_to_int.sql');
    const sql = fs.readFileSync(sqlFile, 'utf8');

    console.log('\n开始执行迁移...\n');
    console.log('⚠️  警告：此迁移会删除 partners 表的所有数据！\n');

    // 步骤1: 删除外键约束
    console.log('步骤1: 删除外键约束...');
    try {
      // 先查询外键名称
      const [constraints] = await connection.query(`
        SELECT CONSTRAINT_NAME 
        FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
        WHERE TABLE_SCHEMA = ? 
        AND TABLE_NAME = 'local_users' 
        AND REFERENCED_TABLE_NAME = 'partners'
      `, [config.database]);
      
      if (constraints.length > 0) {
        for (const constraint of constraints) {
          await connection.query(`
            ALTER TABLE local_users DROP FOREIGN KEY ${constraint.CONSTRAINT_NAME}
          `);
        }
        console.log('✓ 外键约束已删除\n');
      } else {
        console.log('⚠ 未找到外键约束\n');
      }
    } catch (error) {
      console.log('⚠ 删除外键时出错:', error.message, '\n');
    }

    // 步骤2: 删除 partners 表
    console.log('步骤2: 删除 partners 表...');
    try {
      await connection.query('DROP TABLE IF EXISTS partners');
      console.log('✓ partners 表已删除\n');
    } catch (error) {
      console.error('删除表失败:', error.message);
      throw error;
    }

    // 步骤3: 重新创建 partners 表（ID 为自增 INT）
    console.log('步骤3: 重新创建 partners 表（ID 为自增 INT）...');
    try {
      await connection.query(`
        CREATE TABLE partners (
          id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Partner ID（自增）',
          name VARCHAR(200) NOT NULL COMMENT 'Partner名称',
          code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Partner代码',
          status VARCHAR(20) NOT NULL DEFAULT 'active' COMMENT '状态: active/inactive',
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
          updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
          INDEX idx_partners_code (code),
          INDEX idx_partners_status (status)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Partner表'
      `);
      console.log('✓ partners 表已创建\n');
    } catch (error) {
      console.error('创建表失败:', error.message);
      throw error;
    }

    // 步骤4: 清空 local_users.partner_id 字段（因为旧值是 UUID，无法转换为 INT）
    console.log('步骤4: 清空 local_users.partner_id 字段...');
    try {
      await connection.query(`
        UPDATE local_users SET partner_id = NULL
      `);
      console.log('✓ partner_id 字段已清空\n');
    } catch (error) {
      console.log('⚠ 清空字段时出错:', error.message, '\n');
    }

    // 步骤5: 修改 local_users.partner_id 字段类型
    console.log('步骤5: 修改 local_users.partner_id 字段类型...');
    try {
      await connection.query(`
        ALTER TABLE local_users MODIFY COLUMN partner_id INT COMMENT '关联的Partner ID'
      `);
      console.log('✓ partner_id 字段类型已修改\n');
    } catch (error) {
      console.error('修改字段类型失败:', error.message);
      throw error;
    }

    // 步骤6: 重新添加外键约束
    console.log('步骤6: 重新添加外键约束...');
    try {
      await connection.query(`
        ALTER TABLE local_users 
        ADD CONSTRAINT local_users_ibfk_1 
        FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE SET NULL
      `);
      console.log('✓ 外键约束已添加\n');
    } catch (error) {
      console.log('⚠ 添加外键约束时出错:', error.message, '\n');
    }

    // 步骤7: 验证迁移结果
    console.log('步骤7: 验证迁移结果...\n');
    const [partnersDesc] = await connection.query('DESCRIBE partners');
    console.log('partners 表结构:');
    console.table(partnersDesc);
    
    const [usersDesc] = await connection.query('DESCRIBE local_users');
    console.log('\nlocal_users 表结构:');
    console.table(usersDesc);

    console.log('✅ 迁移完成！');

  } catch (error) {
    console.error('\n❌ 迁移失败:', error.message);
    if (error.code) {
      console.error('错误代码:', error.code);
    }
    if (error.sql) {
      console.error('SQL:', error.sql);
    }
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n数据库连接已关闭');
    }
  }
}

// 运行迁移
runMigration();

