const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();
const { promisify } = require('util');
const { logger } = require('../utils/logger');
const { getDatabaseType, getMySQLPoolConfig, DB_TYPES, isSQLite } = require('./dbConfig');

let pool;
let sqliteDb = null;

async function connectDatabase() {
  try {
    const dbType = getDatabaseType();
    
    if (dbType === DB_TYPES.SQLITE) {
      // SQLite 连接
      const path = require('path');
      const fs = require('fs');
      const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, '../../data/partner.db');
      const dbDir = path.dirname(dbPath);
      
      // 确保目录存在
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
        logger.info(`Created SQLite database directory: ${dbDir}`);
      }
      
      sqliteDb = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          logger.error('SQLite connection failed:', err.message);
          throw err;
        }
        logger.info(`SQLite database connected: ${dbPath}`);
      });
      
      // 启用外键约束
      sqliteDb.run('PRAGMA foreign_keys = ON');
      
      // 测试连接
      await promisify(sqliteDb.get.bind(sqliteDb))('SELECT 1');
      
      logger.info('SQLite database connection pool created successfully');
    } else {
      // MySQL 连接
      const config = getMySQLPoolConfig();
      if (!config) {
        logger.warn('DATABASE_URL is not defined, skipping database connection');
        return;
      }

      pool = mysql.createPool(config);

      // 测试连接
      const connection = await pool.getConnection();
      await connection.ping();
      connection.release();

      logger.info('MySQL database connection pool created successfully');
    }
  } catch (error) {
    if (isSQLite()) {
      logger.error('SQLite connection failed:', error.message);
    } else {
      if (error.code === 'ECONNREFUSED') {
        logger.error('Cannot connect to MySQL server. Please ensure MySQL is running.');
      } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
        logger.error('MySQL access denied. Please check your database credentials.');
      } else if (error.code === 'ER_BAD_DB_ERROR') {
        logger.error('Database does not exist. Please run database initialization first.');
      } else {
        logger.error('Database connection failed:', error.message);
      }
    }
    // 不抛出错误，允许服务在没有数据库的情况下启动
    logger.warn('Continuing without database connection...');
  }
}

function getDatabase() {
  const dbType = getDatabaseType();
  
  if (dbType === DB_TYPES.SQLITE) {
    if (!sqliteDb) {
      throw new Error('SQLite database is not initialized. Please ensure SQLite database is configured correctly.');
    }
    return sqliteDb;
  } else {
    if (!pool) {
      throw new Error('Database pool is not initialized. Please ensure MySQL is running and DATABASE_URL is configured correctly.');
    }
    return pool;
  }
}

function isDatabaseConnected() {
  const dbType = getDatabaseType();
  if (dbType === DB_TYPES.SQLITE) {
    return sqliteDb !== null;
  } else {
    return pool !== undefined;
  }
}

async function closeDatabase() {
  const dbType = getDatabaseType();
  
  if (dbType === DB_TYPES.SQLITE) {
    if (sqliteDb) {
      await promisify(sqliteDb.close.bind(sqliteDb))();
      logger.info('SQLite database connection closed');
      sqliteDb = null;
    }
  } else {
    if (pool) {
      await pool.end();
      logger.info('MySQL database connection pool closed');
      pool = undefined;
    }
  }
}

module.exports = {
  connectDatabase,
  getDatabase,
  isDatabaseConnected,
  closeDatabase,
  isSQLite
};

