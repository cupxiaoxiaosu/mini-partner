const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// 加载 .env 文件（如果存在）
const envPath = path.join(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  require('dotenv').config({ path: envPath });
}

async function runMigration() {
  // 读取数据库配置
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.error('错误: DATABASE_URL 环境变量未设置');
    console.error('请设置 DATABASE_URL，格式: mysql://user:password@host:port/database');
    process.exit(1);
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

  // 读取迁移脚本
  const migrationPath = path.join(__dirname, '../sql/migrate_ids_to_auto_increment.sql');
  if (!fs.existsSync(migrationPath)) {
    console.error(`错误: 迁移脚本不存在: ${migrationPath}`);
    process.exit(1);
  }

  const migrationSQL = fs.readFileSync(migrationPath, 'utf-8');

  let connection;
  try {
    console.log('正在连接数据库...');
    connection = await mysql.createConnection(config);
    console.log('数据库连接成功！\n');

    console.log('⚠️  警告: 此迁移脚本会删除 roles 和 local_users 表中的所有数据！');
    console.log('正在执行迁移脚本...\n');

    // 执行迁移脚本
    const [results] = await connection.query(migrationSQL);

    console.log('✅ 迁移完成！\n');

    // 验证结果
    console.log('验证迁移结果:');
    console.log('='.repeat(50));

    // 检查 roles 表结构
    const [rolesDesc] = await connection.query('DESCRIBE roles');
    console.log('\nroles 表结构:');
    console.table(rolesDesc);

    // 检查 local_users 表结构
    const [usersDesc] = await connection.query('DESCRIBE local_users');
    console.log('\nlocal_users 表结构:');
    console.table(usersDesc);

    // 检查初始角色数据
    const [roles] = await connection.query('SELECT id, name, description FROM roles');
    console.log('\n初始角色数据:');
    console.table(roles);

    console.log('\n✅ 迁移验证完成！');

  } catch (error) {
    console.error('\n❌ 迁移失败:');
    console.error(error.message);
    if (error.code) {
      console.error(`错误代码: ${error.code}`);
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

