const { Sequelize } = require('sequelize');
const { logger } = require('../utils/logger');
const { getDatabaseConfig, getDatabaseUrl, isSQLite } = require('./dbConfig');

let sequelize = null;

function initSequelize() {
  try {
    const config = getDatabaseConfig();
    
    if (isSQLite()) {
      // SQLite 配置
      sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: config.storage,
        logging: config.logging,
        pool: config.pool,
        define: config.define
      });
      
      logger.info(`Sequelize initialized with SQLite: ${config.storage}`);
    } else {
      // MySQL 配置
      const dbUrl = getDatabaseUrl();
      if (!dbUrl) {
        logger.warn('DATABASE_URL is not defined, Sequelize will not be initialized');
        return null;
      }
      
      const url = new URL(dbUrl);
      sequelize = new Sequelize(url.pathname.slice(1), url.username, url.password, {
        host: url.hostname,
        port: parseInt(url.port) || 3306,
        dialect: 'mysql',
        logging: config.logging,
        pool: config.pool,
        define: config.define
      });
      
      logger.info('Sequelize initialized with MySQL');
    }

    return sequelize;
  } catch (error) {
    logger.error('Failed to initialize Sequelize:', error.message);
    return null;
  }
}

function getSequelize() {
  if (!sequelize) {
    sequelize = initSequelize();
  }
  if (!sequelize) {
    throw new Error('Sequelize is not initialized. Please ensure database is configured correctly.');
  }
  return sequelize;
}

async function testConnection() {
  try {
    const seq = getSequelize();
    if (!seq) {
      return false;
    }
    await seq.authenticate();
    logger.info('Sequelize connection has been established successfully.');
    return true;
  } catch (error) {
    logger.error('Unable to connect to the database:', error.message);
    return false;
  }
}

module.exports = {
  getSequelize,
  initSequelize,
  testConnection,
  Sequelize
};

