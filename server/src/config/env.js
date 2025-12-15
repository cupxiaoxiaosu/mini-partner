/**
 * 环境变量配置管理
 * 统一管理所有环境变量，提供默认值和类型转换
 */

// 应用配置
const appConfig = {
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
};

// 数据库配置
const dbConfig = {
  type: process.env.DB_TYPE || 'mysql',
  mysqlUrl: process.env.DATABASE_URL || '',
  sqlitePath: process.env.SQLITE_DB_PATH || './data/partner.db',
};

// JWT 配置
const jwtConfig = {
  secret: process.env.JWT_SECRET || 'default-secret-key-change-in-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '86400', // 24小时
};

// CORS 配置
const corsConfig = {
  origin: process.env.CORS_ORIGIN 
    ? process.env.CORS_ORIGIN.split(',').map(origin => origin.trim())
    : ['http://localhost:5173', 'http://localhost:5174'],
};

// 日志配置
const logConfig = {
  level: process.env.LOG_LEVEL || (appConfig.env === 'production' ? 'info' : 'debug'),
  dir: process.env.LOG_DIR || './logs',
};

// 限流配置
const rateLimitConfig = {
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15分钟
  maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
};

// 安全配置
const securityConfig = {
  helmetEnabled: process.env.HELMET_ENABLED !== 'false',
  bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS || '10', 10),
};

// Account Service 配置
const accountServiceConfig = {
  url: process.env.ACCOUNT_SERVICE_URL || 'http://localhost:3001',
  apiKey: process.env.ACCOUNT_SERVICE_API_KEY || '',
};

// 验证必需的环境变量
function validateConfig() {
  const errors = [];

  // 生产环境必须设置 JWT_SECRET
  if (appConfig.env === 'production' && jwtConfig.secret === 'default-secret-key-change-in-production') {
    errors.push('JWT_SECRET must be set in production environment');
  }

  // MySQL 配置验证
  if (dbConfig.type === 'mysql' && !dbConfig.mysqlUrl) {
    errors.push('DATABASE_URL is required when DB_TYPE=mysql');
  }

  if (errors.length > 0) {
    console.warn('⚠️  Configuration warnings:');
    errors.forEach(error => console.warn(`  - ${error}`));
  }

  return errors.length === 0;
}

// 获取当前环境信息
function getEnvInfo() {
  return {
    environment: appConfig.env,
    port: appConfig.port,
    database: {
      type: dbConfig.type,
      path: dbConfig.type === 'sqlite' ? dbConfig.sqlitePath : dbConfig.mysqlUrl,
    },
    jwt: {
      expiresIn: `${parseInt(jwtConfig.expiresIn) / 3600} hours`,
    },
    cors: {
      origins: corsConfig.origin,
    },
    logging: {
      level: logConfig.level,
    },
  };
}

module.exports = {
  app: appConfig,
  db: dbConfig,
  jwt: jwtConfig,
  cors: corsConfig,
  log: logConfig,
  rateLimit: rateLimitConfig,
  security: securityConfig,
  accountService: accountServiceConfig,
  validateConfig,
  getEnvInfo,
};

