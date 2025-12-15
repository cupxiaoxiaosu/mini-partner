const path = require('path');
const fs = require('fs');
const { logger } = require('../utils/logger');

// 支持的数据库类型
const DB_TYPES = {
  MYSQL: 'mysql',
  SQLITE: 'sqlite'
};

// 获取数据库类型（从环境变量或默认值）
function getDatabaseType() {
  const dbType = (process.env.DB_TYPE || 'mysql').toLowerCase();
  
  if (dbType === 'sqlite' || dbType === 'sqlite3') {
    return DB_TYPES.SQLITE;
  }
  
  return DB_TYPES.MYSQL;
}

// 获取数据库配置
function getDatabaseConfig() {
  const dbType = getDatabaseType();
  
  if (dbType === DB_TYPES.SQLITE) {
    // SQLite 配置
    const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, '../../data/partner.db');
    const dbDir = path.dirname(dbPath);
    
    // 确保目录存在
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
      logger.info(`Created SQLite database directory: ${dbDir}`);
    }
    
    return {
      type: DB_TYPES.SQLITE,
      storage: dbPath,
      dialect: 'sqlite',
      logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      },
      define: {
        timestamps: true,
        underscored: false
      }
    };
  } else {
    // MySQL 配置
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      throw new Error('DATABASE_URL is required for MySQL database');
    }
    
    const url = new URL(dbUrl);
    return {
      type: DB_TYPES.MYSQL,
      host: url.hostname,
      port: parseInt(url.port) || 3306,
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
      dialect: 'mysql',
      logging: process.env.NODE_ENV === 'development' ? (msg) => logger.debug(msg) : false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      },
      define: {
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
        timestamps: true,
        underscored: false
      }
    };
  }
}

// 获取数据库连接 URL（用于 Sequelize）
function getDatabaseUrl() {
  const dbType = getDatabaseType();
  
  if (dbType === DB_TYPES.SQLITE) {
    const dbPath = process.env.SQLITE_DB_PATH || path.join(__dirname, '../../data/partner.db');
    return `sqlite:${dbPath}`;
  } else {
    return process.env.DATABASE_URL;
  }
}

// 获取 MySQL 连接池配置（用于原生 MySQL 查询）
function getMySQLPoolConfig() {
  const dbType = getDatabaseType();
  
  if (dbType === DB_TYPES.SQLITE) {
    return null; // SQLite 不需要连接池配置
  }
  
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    return null;
  }
  
  const url = new URL(dbUrl);
  return {
    host: url.hostname,
    port: parseInt(url.port) || 3306,
    user: url.username,
    password: url.password,
    database: url.pathname.slice(1),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  };
}

module.exports = {
  DB_TYPES,
  getDatabaseType,
  getDatabaseConfig,
  getDatabaseUrl,
  getMySQLPoolConfig,
  isSQLite: () => getDatabaseType() === DB_TYPES.SQLITE,
  isMySQL: () => getDatabaseType() === DB_TYPES.MYSQL
};

