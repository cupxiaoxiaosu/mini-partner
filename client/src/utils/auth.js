// 获取 token
export function getToken() {
  return localStorage.getItem('token') || ''
}

// 设置 token
export function setToken(token) {
  if (token) {
    localStorage.setItem('token', token)
  } else {
    localStorage.removeItem('token')
  }
}

// 检查是否已认证
export function isAuthenticated() {
  return !!getToken()
}

// 获取用户信息
export function getUser() {
  const userStr = localStorage.getItem('user')
  return userStr ? JSON.parse(userStr) : null
}

// 设置用户信息
export function setUser(user) {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user))
  } else {
    localStorage.removeItem('user')
  }
}

// 获取角色
export function getRoles() {
  const rolesStr = localStorage.getItem('roles')
  return rolesStr ? JSON.parse(rolesStr) : []
}

// 设置角色
export function setRoles(roles) {
  if (roles && roles.length > 0) {
    localStorage.setItem('roles', JSON.stringify(roles))
  } else {
    localStorage.removeItem('roles')
  }
}

// 清除所有认证信息
export function clearAuth() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  localStorage.removeItem('roles')
}

// 根据角色获取路由路径（跳转到欢迎页面）
export function getRouteByRole(role) {
  // 处理角色名称映射（支持连字符和下划线两种格式）
  const normalizedRole = role ? role.replace(/-/g, '_') : ''
  
  const roleRoutes = {
    'keycloak_admin': '/keycloak_admin/welcome',
    'keycloak_user': '/keycloak_user/welcome',
    'partner_admin': '/partner_admin/welcome',
    'partner_user': '/partner_user/welcome'
  }
  return roleRoutes[normalizedRole] || '/login'
}

