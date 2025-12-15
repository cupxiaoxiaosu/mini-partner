import axios from 'axios'
import router from '@/router'
import { Message } from 'element-ui'
import { getToken, clearAuth } from '@/utils/auth'

const service = axios.create({
  baseURL: process.env.VUE_APP_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data

    if (res.success === false) {
      Message.error(res.error?.message || '请求失败')
      return Promise.reject(new Error(res.error?.message || '请求失败'))
    }

    return res
  },
  error => {
    if (error.response) {
      const { status, data } = error.response

      if (status === 401) {
        clearAuth()
        // 如果当前不在登录页，才进行导航
        if (router.currentRoute.path !== '/login') {
          router.push('/login').catch(err => {
            // 忽略重复导航错误
            if (err.name !== 'NavigationDuplicated') {
              console.error('Navigation error:', err)
            }
          })
        }
        Message.error('登录已过期，请重新登录')
      } else if (status === 403) {
        Message.error('权限不足')
      } else if (status === 404) {
        Message.error('请求的资源不存在')
      } else if (status >= 500) {
        Message.error('服务器错误，请稍后重试')
      } else {
        Message.error(data?.error?.message || '请求失败')
      }
    } else {
      Message.error('网络错误，请检查网络连接')
    }

    return Promise.reject(error)
  }
)

export default service

