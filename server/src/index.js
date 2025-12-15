const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const { errorHandler } = require('./middleware/errorHandler');
const { logger } = require('./utils/logger');
const { requestLogger } = require('./middleware/requestLogger');
const { rateLimiter } = require('./middleware/rateLimiter');
const { connectDatabase } = require('./config/database');
const { initRoutes } = require('./routes');
const { initializeDatabase } = require('./utils/dbInit');
const { initSequelize, testConnection } = require('./config/sequelize');
const { app: appConfig, cors: corsConfig, security: securityConfig, validateConfig, getEnvInfo } = require('./config/env');

// 加载环境变量
// 支持通过 DB_CONFIG 环境变量指定数据库配置文件
// 例如: DB_CONFIG=mysql 或 DB_CONFIG=sqlite 或 DB_CONFIG=sqlite3
const dbConfig = process.env.DB_CONFIG; // mysql, sqlite, 或 sqlite3
const env = process.env.NODE_ENV || 'development';
const envDefault = '.env';
const envLocal = `.env.${env}.local`;

// 标准化数据库配置名称（sqlite3 -> sqlite）
const normalizedDbConfig = dbConfig === 'sqlite3' ? 'sqlite' : dbConfig;

// 按优先级加载环境变量文件（后面的会覆盖前面的）
// 注意：如果指定了 DB_CONFIG，先加载数据库配置，再加载默认配置，确保数据库配置优先级最高
if (normalizedDbConfig === 'mysql' || normalizedDbConfig === 'sqlite') {
  const dbConfigFile = `.env.${normalizedDbConfig}`;
  const fs = require('fs');
  if (fs.existsSync(dbConfigFile)) {
    dotenv.config({ path: dbConfigFile }); // 先加载数据库特定配置
    console.log(`📦 加载数据库配置: ${dbConfigFile}`);
  } else {
    console.warn(`⚠️  数据库配置文件不存在: ${dbConfigFile}`);
  }
}

// 加载默认配置（如果存在）
dotenv.config({ path: envDefault }); // 加载默认配置

// 加载环境特定配置（如果存在）
const envFile = `.env.${env}`;
dotenv.config({ path: envFile }); // 加载环境特定配置

// 加载本地覆盖配置（如果存在）
dotenv.config({ path: envLocal }); // 加载本地覆盖配置（如果存在）

// 如果指定了 DB_CONFIG，确保数据库类型正确设置（优先级最高）
if (normalizedDbConfig === 'mysql' || normalizedDbConfig === 'sqlite') {
  // 强制设置数据库类型，确保不被其他配置覆盖
  process.env.DB_TYPE = normalizedDbConfig === 'mysql' ? 'mysql' : 'sqlite';
  
  // 如果是 SQLite，清除可能存在的 MySQL DATABASE_URL，避免混淆
  if (normalizedDbConfig === 'sqlite') {
    delete process.env.DATABASE_URL;
  }
  
  // 如果是 MySQL，确保有 DATABASE_URL
  if (normalizedDbConfig === 'mysql' && !process.env.DATABASE_URL) {
    console.warn('⚠️  MySQL 配置需要 DATABASE_URL，但未找到');
  }
}

// 验证配置
validateConfig();

// 显示环境信息
const envInfo = getEnvInfo();
logger.info('Environment configuration:', envInfo);
console.log(`\n🚀 Starting server...`);
console.log(`   Environment: ${envInfo.environment}`);
console.log(`   Port: ${envInfo.port}`);
if (dbConfig) {
  console.log(`   Database Config: ${dbConfig} (${dbConfig === 'mysql' ? 'MySQL' : 'SQLite'})`);
}
console.log(`   Database: ${envInfo.database.type} (${envInfo.database.path})\n`);

const app = express();
const PORT = appConfig.port;

// 安全中间件
if (securityConfig.helmetEnabled) {
  app.use(helmet());
  logger.info('Helmet security headers enabled');
}

// CORS配置
app.use(cors({
  origin: corsConfig.origin,
  credentials: true
}));

// 请求体解析
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 请求日志中间件
app.use(requestLogger);

// 限流中间件
app.use('/api/', rateLimiter);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API路由
app.use('/api', initRoutes());

// 静态文件服务（用于提供前端构建文件）
app.use(express.static('public'));

// 前端路由fallback（SPA支持）
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile('index.html', { root: 'public' });
  }
});

// 错误处理中间件（必须放在最后）
app.use(errorHandler);

// 启动服务器
async function startServer() {
  try {
    // 初始化数据库（创建数据库和表，初始化数据）
    await initializeDatabase();

    // 连接数据库
    await connectDatabase();
    logger.info('Database connected successfully');

    // 初始化 Sequelize
    initSequelize();
    await testConnection();

    // 启动HTTP服务器
    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    // 如果是数据库连接错误，允许服务继续启动（数据库可能稍后配置）
    if (error instanceof Error && error.message.includes('Database')) {
      logger.warn('Starting server without database connection...');
      app.listen(PORT, () => {
        logger.info(`Server is running on port ${PORT} (without database)`);
        logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      });
    } else {
      process.exit(1);
    }
  }
}

// 优雅关闭
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

startServer();

