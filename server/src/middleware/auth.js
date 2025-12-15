const jwt = require('jsonwebtoken');
const { AppError } = require('./errorHandler');
const { logger } = require('../utils/logger');
const getUser = require('../models/User');

async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new AppError('Authentication token is required', 401);
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined');
    }

    // 验证Token
    const decoded = jwt.verify(token, jwtSecret);

    // 提取用户信息
    req.user = {
      id: decoded.id,
      username: decoded.username || decoded.preferred_username,
      email: decoded.email,
      full_name: decoded.full_name || decoded.name,
      partner_id: decoded.partner_id,
      auth_type: decoded.auth_type || (decoded.iss?.includes('keycloak') ? 'keycloak' : 'local'),
      roles: [], // 将从数据库查询
    };

    // 从数据库查询用户角色（因为token中不包含roles）
    let roles = [];
    if (req.user.username) {
      try {
        const User = getUser();
        const user = await User.findOne({
          where: { username: req.user.username }
        });
        if (user) {
          roles = user.roles || [];
        }
      } catch (dbError) {
        // 如果数据库查询失败，记录警告但不阻止认证
        logger.warn('Failed to query user roles from database:', dbError.message);
      }
    }

    req.user.roles = roles;
    req.roles = roles;
    req.authType = req.user.auth_type;

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Invalid authentication token', 401));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('Authentication token has expired', 401));
    } else {
      next(error);
    }
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    next()
  }
  // return (req, res, next) => {
  //   if (!req.user) {
  //     return next(new AppError('Authentication required', 401));
  //   }

  //   const userRoles = req.roles || [];
  //   const hasRole = allowedRoles.some(role => userRoles.includes(role));

  //   if (!hasRole) {
  //     logger.warn({
  //       message: 'Access denied: insufficient permissions',
  //       user: req.user.username,
  //       requiredRoles: allowedRoles,
  //       userRoles: userRoles,
  //       path: req.path,
  //     });
  //     return next(new AppError('Insufficient permissions', 403));
  //   }

  //   next();
  // };
}

// 可选认证（有Token则验证，没有Token则跳过）
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(); // 没有Token，继续执行
  }

  // 有Token则验证
  authenticateToken(req, res, next);
}

module.exports = {
  authenticateToken,
  requireRole,
  optionalAuth
};

