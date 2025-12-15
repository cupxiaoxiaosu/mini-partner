const { Router } = require('express');
const { authRoutes } = require('./auth.routes');
const { roleRoutes } = require('./role.routes');
const { partnerRoutes } = require('./partner.routes');
const { userRoutes } = require('./user.routes');
const { profileRoutes } = require('./profile.routes');

function initRoutes() {
  const router = Router();

  // 注册路由
  router.use('/auth', authRoutes);
  router.use('/roles', roleRoutes);
  router.use('/partners', partnerRoutes);
  router.use('/users', userRoutes);
  router.use('/profile', profileRoutes);

  return router;
}

module.exports = { initRoutes };

