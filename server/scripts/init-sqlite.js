#!/usr/bin/env node

/**
 * SQLite 数据库初始化脚本
 * 用于创建和初始化 SQLite 数据库文件
 */

const sqlite3 = require('sqlite3').verbose();
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

// 获取数据库路径
// 脚本在 server/scripts/ 目录，数据库在 server/data/ 目录
const dbPath = process.env.SQLITE_DB_PATH || path.resolve(__dirname, '../../data/partner.db');
const dbDir = path.dirname(dbPath);

console.log('🚀 SQLite 数据库初始化工具');
console.log('================================\n');
console.log(`数据库路径: ${dbPath}`);
console.log(`数据库目录: ${dbDir}\n`);

// 确保目录存在
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
  console.log(`✅ 已创建数据库目录: ${dbDir}`);
} else {
  console.log(`✅ 数据库目录已存在: ${dbDir}`);
}

// 检查数据库文件是否已存在
const dbExists = fs.existsSync(dbPath);

if (dbExists) {
  console.log(`⚠️  数据库文件已存在: ${dbPath}`);
  console.log('   如果继续，将重新初始化数据库（会删除现有数据）\n');
  
  // 询问是否继续（在非交互模式下自动继续）
  if (process.argv.includes('--force')) {
    console.log('   使用 --force 参数，删除现有数据库文件...');
    fs.unlinkSync(dbPath);
  } else {
    console.log('   提示: 使用 --force 参数可以强制重新初始化');
    console.log('   示例: node scripts/init-sqlite.js --force\n');
  }
}

// 创建或打开数据库
console.log('📦 创建数据库连接...');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ 数据库连接失败:', err.message);
    process.exit(1);
  }
  console.log('✅ 数据库连接成功\n');
});

// 将回调函数转换为 Promise
const dbAsync = {
  run: promisify(db.run.bind(db)),
  get: promisify(db.get.bind(db)),
  all: promisify(db.all.bind(db)),
  exec: promisify(db.exec.bind(db))
};

async function initializeDatabase() {
  try {
    // 启用外键约束
    console.log('🔧 启用外键约束...');
    await dbAsync.run('PRAGMA foreign_keys = ON');
    console.log('✅ 外键约束已启用\n');

    // 读取 SQLite 初始化文件
    // 脚本在 server/scripts/，SQL 文件在 server/sql/
    // 使用绝对路径，从脚本所在目录计算
    const scriptDir = __dirname; // server/scripts/
    const serverDir = path.resolve(scriptDir, '..'); // server/
    const sqlPath = path.resolve(serverDir, 'sql/init_sqlite.sql');
    
    console.log(`📄 查找 SQL 文件: ${sqlPath}`);
    
    if (!fs.existsSync(sqlPath)) {
      console.error(`❌ SQL 初始化文件不存在: ${sqlPath}`);
      console.error(`   请确保文件存在于: ${path.resolve(serverDir, 'sql/init_sqlite.sql')}`);
      process.exit(1);
    }

    console.log('📄 读取初始化 SQL 脚本...');
    const sql = fs.readFileSync(sqlPath, 'utf-8');
    console.log('✅ SQL 脚本读取成功\n');

    // SQLite 需要逐条执行 SQL 语句
    console.log('⚙️  执行数据库初始化...\n');
    
    // 移除注释和空行，然后按分号分割
    const cleanedSql = sql
      .split('\n')
      .map(line => {
        // 移除行注释
        const commentIndex = line.indexOf('--');
        if (commentIndex >= 0) {
          return line.substring(0, commentIndex);
        }
        return line;
      })
      .join('\n');
    
    const statements = cleanedSql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.match(/^\s*$/));
    
    let successCount = 0;
    let skipCount = 0;
    
    for (const statement of statements) {
      if (statement && !statement.startsWith('--')) {
        try {
          await dbAsync.run(statement + ';');
          successCount++;
          // 显示创建的表
          if (statement.toUpperCase().includes('CREATE TABLE')) {
            const tableMatch = statement.match(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)/i);
            if (tableMatch) {
              console.log(`   ✅ 创建表: ${tableMatch[1]}`);
            }
          }
        } catch (error) {
          // 忽略已存在的表/索引错误
          if (error.message.includes('already exists') || 
              error.message.includes('duplicate') ||
              error.message.includes('UNIQUE constraint failed')) {
            skipCount++;
          } else {
            console.error(`   ❌ SQL 执行错误: ${error.message}`);
            const sqlPreview = statement.substring(0, 80).replace(/\s+/g, ' ');
            console.error(`   SQL: ${sqlPreview}...`);
          }
        }
      }
    }

    console.log(`\n✅ 数据库初始化完成！`);
    console.log(`   - 成功执行: ${successCount} 条语句`);
    if (skipCount > 0) {
      console.log(`   - 跳过: ${skipCount} 条语句（已存在）`);
    }

    // 验证表是否创建成功
    console.log('\n🔍 验证数据库结构...');
    const tables = await dbAsync.all(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    );
    
    console.log(`\n📊 数据库中的表 (${tables.length} 个):`);
    tables.forEach(table => {
      console.log(`   - ${table.name}`);
    });

    // 检查角色数据
    console.log('\n🔍 检查初始数据...');
    const roles = await dbAsync.all('SELECT * FROM roles');
    console.log(`   - 角色数量: ${roles.length}`);
    roles.forEach(role => {
      console.log(`     • ${role.name}: ${role.description || '无描述'}`);
    });

    console.log('\n✨ 数据库初始化成功完成！\n');
    console.log(`📁 数据库文件位置: ${dbPath}`);
    console.log(`💡 提示: 确保在 .env 文件中设置 DB_TYPE=sqlite\n`);

  } catch (error) {
    console.error('\n❌ 数据库初始化失败:', error.message);
    if (error.stack) {
      console.error('堆栈:', error.stack);
    }
    process.exit(1);
  } finally {
    db.close((err) => {
      if (err) {
        console.error('关闭数据库连接时出错:', err.message);
      } else {
        console.log('✅ 数据库连接已关闭');
      }
    });
  }
}

// 运行初始化
initializeDatabase();

