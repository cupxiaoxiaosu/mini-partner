const { Router } = require('express');
const jwt = require('jsonwebtoken');
const { authenticateToken } = require('../middleware/auth');
const { loginRateLimiter } = require('../middleware/rateLimiter');
const { AppError } = require('../middleware/errorHandler');
const AccountService = require('../utils/AccountService');
const resWrapper = require('../utils/resWrapper');
const getUser = require('../models/User');

const authRoutes = Router();

// Keycloak 登录
authRoutes.post('/keycloak/login', loginRateLimiter, resWrapper(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new AppError('Username and password are required', 400);
  }

  const user = AccountService.getAccount('keycloak', username);
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (password !== user.password) {
    throw new AppError('Invalid credentials', 401);
  }

  // 从数据库查询用户角色
  const User = getUser();
  const dbUser = await User.findOne({
    where: { username: user.username }
  });
  
  const roles = dbUser ? (dbUser.roles || []) : [user.username];

  const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      auth_type: 'keycloak',
    },
    jwtSecret,
    { expiresIn: '24h' }
  );

  return {
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      roles: roles,
    },
    accessToken: token,
  };
}));

// vidaaaccout 登录
authRoutes.post('/vidaaaccout/login', loginRateLimiter, resWrapper(async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    throw new AppError('Username and password are required', 400);
  }

  const user = AccountService.getAccount('vidaaaccout', username);
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (password !== user.password) {
    throw new AppError('Invalid credentials', 401);
  }

  // 从数据库查询用户角色
  const User = getUser();
  const dbUser = await User.findOne({
    where: { username: user.username }
  });
  
  const roles = dbUser ? (dbUser.roles || []) : [];

  const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.full_name,
      auth_type: 'vidaaaccout',
    },
    jwtSecret,
    { expiresIn: '24h' }
  );

  return {
    user: dbUser,
    accessToken: token,
  };
}));

authRoutes.post('/keycloak/callback', resWrapper(async (_req, _res) => {
  // TODO: 实现Keycloak回调逻辑
  return { message: 'Keycloak callback endpoint - to be implemented' };
}));

authRoutes.post('/logout', authenticateToken, resWrapper(async (_req, _res) => {
  return { message: 'Logout successful' };
}));

authRoutes.get('/me', authenticateToken, resWrapper(async (req, res) => {
  // 从数据库查询用户角色
  let roles = [];
  if (req.user?.username) {
    const User = getUser();
    const user = await User.findOne({
      where: { username: req.user.username }
    });
    if (user) {
      roles = user.roles || [];
    }
  }

  // 返回用户信息和角色
  return {
    user: req.user,
    roles: roles,
    permissions: [],
  };
}));

// vidaaaccout 添加账户
authRoutes.post('/vidaaaccout/add', authenticateToken, resWrapper(async (req, res) => {
  const { username, password, email, full_name } = req.body;

  if (!username || !password) {
    throw new AppError('Username and password are required', 400);
  }

  const newAccount = AccountService.addAccount('vidaaaccout', {
    username,
    password,
    email,
    full_name,
    roles: [] // 默认空角色数组，角色通过用户管理接口分配
  });

  // 返回创建的账户信息
  return {
    account: {
      id: newAccount.id,
      username: newAccount.username,
      email: newAccount.email,
      full_name: newAccount.full_name,
      roles: newAccount.roles
    },
    message: 'Account created successfully'
  };
}));

// vidaaaccout 更新账户
authRoutes.put('/vidaaaccout/update/:username', authenticateToken, resWrapper(async (req, res) => {
  const { username } = req.params;
  const { password, email, full_name } = req.body;

  const updatedAccount = AccountService.updateAccount('vidaaaccout', username, {
    password,
    email,
    full_name
  });

  // 返回更新的账户信息
  return {
    account: {
      id: updatedAccount.id,
      username: updatedAccount.username,
      email: updatedAccount.email,
      full_name: updatedAccount.full_name,
      roles: updatedAccount.roles
    },
    message: 'Account updated successfully'
  };
}));

module.exports = { authRoutes };

