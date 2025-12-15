import request from './request'

export function login(type, credentials) {
  const endpoint = type === 'keycloak' ? '/auth/keycloak/login' : '/auth/vidaaaccout/login'
  return request({
    url: endpoint,
    method: 'post',
    data: credentials
  })
}

export function getCurrentUser() {
  return request({
    url: '/auth/me',
    method: 'get'
  })
}

export function logout() {
  return request({
    url: '/auth/logout',
    method: 'post'
  })
}

