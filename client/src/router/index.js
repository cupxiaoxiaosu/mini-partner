import Vue from 'vue'
import VueRouter from 'vue-router'
import { isAuthenticated, getRoles, getRouteByRole } from '@/utils/auth'
import { getCurrentUser } from '@/api/auth'
import { setUser, setRoles } from '@/utils/auth'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/keycloak_admin',
    component: () => import('../views/KeycloakAdmin.vue'),
    meta: { requiresAuth: true, role: 'keycloak_admin' },
    redirect: '/keycloak_admin/welcome',
    children: [
      {
        path: 'welcome',
        name: 'KeycloakAdminWelcome',
        component: () => import('../views/keycloak-admin/Welcome.vue')
      },
      {
        path: 'roles',
        name: 'KeycloakAdminRoleManagement',
        component: () => import('../views/common/RoleManagement.vue')
      }
    ]
  },
  {
    path: '/keycloak_user',
    component: () => import('../views/KeycloakUser.vue'),
    meta: { requiresAuth: true, role: 'keycloak_user' },
    redirect: '/keycloak_user/welcome',
    children: [
      {
        path: 'welcome',
        name: 'KeycloakUserWelcome',
        component: () => import('../views/keycloak-user/Welcome.vue')
      },
      {
        path: 'partners',
        name: 'KeycloakUserPartnerManagement',
        component: () => import('../views/common/PartnerManagement.vue')
      },
      {
        path: 'users',
        name: 'KeycloakUserUserManagement',
        component: () => import('../views/common/UserManagement.vue')
      }
    ]
  },
  {
    path: '/partner_admin',
    component: () => import('../views/PartnerAdmin.vue'),
    meta: { requiresAuth: true, role: 'partner_admin' },
    redirect: '/partner_admin/welcome',
    children: [
      {
        path: 'welcome',
        name: 'PartnerAdminWelcome',
        component: () => import('../views/partner-admin/Welcome.vue')
      },
      {
        path: 'users',
        name: 'PartnerAdminUserManagement',
        component: () => import('../views/common/UserManagement.vue')
      },
      {
        path: 'demo',
        name: 'PartnerAdminDemo',
        component: () => import('../views/common/Demo.vue')
      }
    ]
  },
  {
    path: '/partner_user',
    component: () => import('../views/PartnerUser.vue'),
    meta: { requiresAuth: true, role: 'partner_user' },
    redirect: '/partner_user/welcome',
    children: [
      {
        path: 'welcome',
        name: 'PartnerUserWelcome',
        component: () => import('../views/partner-user/Welcome.vue')
      },
      {
        path: 'profile',
        name: 'PartnerUserProfile',
        component: () => import('../views/common/Profile.vue')
      },
      {
        path: 'demo',
        name: 'PartnerUserDemo',
        component: () => import('../views/common/Demo.vue')
      }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '*',
    redirect: '/login'
  }
]

const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 修复 Vue Router 3.x 重复导航错误
const originalPush = router.push
router.push = function push(location) {
  return originalPush.call(this, location).catch(err => {
    // 忽略重复导航错误
    if (err.name !== 'NavigationDuplicated') {
      return Promise.reject(err)
    }
  })
}

// 路由守卫
router.beforeEach(async (to, from, next) => {
  // 如果访问登录页且已登录，根据角色跳转
  if (to.path === '/login' && isAuthenticated()) {
    try {
      const response = await getCurrentUser()
      const roles = response.data.roles || []
      setUser(response.data.user)
      setRoles(roles)
      if (roles.length > 0) {
        const route = getRouteByRole(roles[0])
        return next(route)
      }
    } catch (error) {
      // 如果获取用户信息失败，清除认证信息
      next()
    }
  }

  // 如果路由需要认证
  if (to.meta.requiresAuth) {
    if (!isAuthenticated()) {
      return next('/login')
    }

    // 检查用户角色
    try {
      const response = await getCurrentUser()
      const roles = response.data.roles || []
      setUser(response.data.user)
      setRoles(roles)

      // 如果路由需要特定角色
      if (to.meta.role && !roles.includes(to.meta.role)) {
        // 用户角色不匹配，跳转到用户对应的路由
        if (roles.length > 0) {
          const route = getRouteByRole(roles[0])
          return next(route)
        }
        return next('/login')
      }

      next()
    } catch (error) {
      // 如果获取用户信息失败，清除认证信息并跳转到登录页
      // 如果已经在登录页，就不需要再导航
      if (to.path !== '/login') {
        next('/login')
      } else {
        next()
      }
    }
  } else {
    next()
  }
})

export default router

