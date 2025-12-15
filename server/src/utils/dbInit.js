const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const { promisify } = require('util');
const fs = require('fs');
const path = require('path');
const { logger } = require('./logger');
const { getDatabaseType, DB_TYPES, isSQLite } = require('../config/dbConfig');

// 将 SQLite 回调函数转换为 Promise
function promisifyDb(db) {
  return {
    run: promisify(db.run.bind(db)),
    get: promisify(db.get.bind(db)),
    all: promisify(db.all.bind(db)),
    exec: promisify(db.exec.bind(db))
  };
}

async function initializeSQLite() {
  try {
    const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, '../../data/partner.db');
    const dbDir = path.dirname(dbPath);
    
    // 确保目录存在
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
      logger.info(`Created SQLite database directory: ${dbDir}`);
    }
    
    // 检查数据库文件是否存在
    const dbExists = fs.existsSync(dbPath);
    
    logger.info(`Starting SQLite database initialization...`);
    logger.info(`Database path: ${dbPath}`);
    
    // 创建或打开数据库
    const db = new sqlite3.Database(dbPath);
    const dbAsync = promisifyDb(db);
    
    try {
      // 启用外键约束
      await dbAsync.run('PRAGMA foreign_keys = ON');
      
      // 读取 SQLite 初始化文件
      const sqlPath = path.join(__dirname, '../../sql/init_sqlite.sql');
      let sql;
      
      if (fs.existsSync(sqlPath)) {
        sql = fs.readFileSync(sqlPath, 'utf-8');
        logger.info('Using SQLite-specific initialization script');
      } else {
        // 如果没有 SQLite 专用文件，使用通用 SQL 文件并转换
        const mysqlSqlPath = path.join(__dirname, '../../sql/init.sql');
        if (!fs.existsSync(mysqlSqlPath)) {
          logger.warn(`SQL file not found: ${mysqlSqlPath}`);
          return;
        }
        sql = fs.readFileSync(mysqlSqlPath, 'utf-8');
        // 转换 MySQL 语法为 SQLite 语法
        sql = convertMySQLToSQLite(sql);
        logger.info('Converted MySQL SQL to SQLite format');
      }
      
      // 移除 MySQL 特定语句
      sql = sql.replace(/CREATE DATABASE.*?;/gi, '');
      sql = sql.replace(/USE.*?;/gi, '');
      sql = sql.replace(/ENGINE=InnoDB/gi, '');
      sql = sql.replace(/DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci/gi, '');
      sql = sql.replace(/AUTO_INCREMENT/gi, 'AUTOINCREMENT');
      sql = sql.replace(/COMMENT\s+['"](.*?)['"]/gi, '');
      
      // SQLite 需要逐条执行 SQL 语句
      logger.info('Executing SQLite initialization script...');
      const statements = sql.split(';').filter(s => s.trim().length > 0);
      
      for (const statement of statements) {
        const trimmed = statement.trim();
        if (trimmed && !trimmed.startsWith('--')) {
          try {
            await dbAsync.run(trimmed);
          } catch (error) {
            // 忽略已存在的表/索引错误
            if (!error.message.includes('already exists') && !error.message.includes('duplicate')) {
              logger.warn(`SQL execution warning: ${error.message}`);
            }
          }
        }
      }
      
      logger.info('SQLite database initialized successfully');
    } finally {
      db.close();
    }
  } catch (error) {
    logger.error('SQLite database initialization failed:', error.message);
    if (error.stack) {
      logger.error('Stack:', error.stack);
    }
    throw error;
  }
}

function convertMySQLToSQLite(sql) {
  // 转换 JSON 类型（SQLite 使用 TEXT）
  sql = sql.replace(/JSON\s+DEFAULT\s+\(JSON_ARRAY\(\)\)/gi, 'TEXT DEFAULT "[]"');
  
  // 转换 TIMESTAMP 默认值
  sql = sql.replace(/TIMESTAMP\s+NOT NULL DEFAULT CURRENT_TIMESTAMP/gi, 'DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP');
  sql = sql.replace(/ON UPDATE CURRENT_TIMESTAMP/gi, '');
  
  // 转换索引语法
  sql = sql.replace(/INDEX\s+(\w+)\s*\(([^)]+)\)/gi, 'CREATE INDEX IF NOT EXISTS $1 ON $TABLE_NAME ($2)');
  
  return sql;
}

async function initializeMySQL() {
  try {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      logger.warn('DATABASE_URL is not defined, skipping database initialization');
      return;
    }

    // 解析数据库URL
    const url = new URL(dbUrl);
    const dbName = url.pathname.slice(1); // 移除前导斜杠
    const config = {
      host: url.hostname,
      port: parseInt(url.port) || 3306,
      user: url.username,
      password: url.password,
      multipleStatements: true, // 允许执行多条SQL语句
    };

    logger.info('Starting MySQL database initialization...');

    // 连接到MySQL服务器（不指定数据库）
    const connection = await mysql.createConnection(config);

    try {
      // 检查数据库是否存在
      const [databases] = await connection.query(
        `SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?`,
        [dbName]
      );

      if (databases.length === 0) {
        logger.info(`Database ${dbName} does not exist, creating...`);
        await connection.query(`CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
        logger.info(`Database ${dbName} created successfully`);
      } else {
        logger.info(`Database ${dbName} already exists`);
      }

      // 切换到目标数据库
      await connection.query(`USE \`${dbName}\``);

      // 读取初始化SQL文件（跳过CREATE DATABASE部分）
      const sqlPath = path.join(__dirname, '../../sql/init.sql');
      if (!fs.existsSync(sqlPath)) {
        logger.warn(`SQL file not found: ${sqlPath}`);
        return;
      }

      let sql = fs.readFileSync(sqlPath, 'utf-8');
      
      // 移除CREATE DATABASE和USE语句（因为我们已经处理了）
      sql = sql.replace(/CREATE DATABASE.*?;/gi, '');
      sql = sql.replace(/USE.*?;/gi, '');

      // 执行SQL脚本
      logger.info('Executing MySQL initialization script...');
      await connection.query(sql);

      logger.info('MySQL database initialized successfully');
    } finally {
      await connection.end();
    }
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      logger.error('Cannot connect to MySQL server. Please ensure MySQL is running.');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      logger.error('MySQL access denied. Please check your database credentials.');
    } else {
      logger.error('MySQL database initialization failed:', error.message);
      if (error.stack) {
        logger.error('Stack:', error.stack);
      }
    }
    throw error;
  }
}

async function initializeDatabase() {
  try {
    const dbType = getDatabaseType();
    
    if (dbType === DB_TYPES.SQLITE) {
      await initializeSQLite();
    } else {
      await initializeMySQL();
    }
  } catch (error) {
    // 不抛出错误，允许服务继续启动（数据库可能稍后配置）
    logger.warn('Continuing server startup without database initialization...');
  }
}

module.exports = { initializeDatabase };

