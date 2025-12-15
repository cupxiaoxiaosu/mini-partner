<template>
  <div class="login-container">
    <div class="background-animation">
      <div class="gradient-orb orb-1"></div>
      <div class="gradient-orb orb-2"></div>
      <div class="gradient-orb orb-3"></div>
    </div>
    
    <div class="login-content">
      <div class="login-card-wrapper">
        <div class="card-glow"></div>
        <el-card class="login-card" shadow="never">
          <div class="logo-section">
            <div class="logo-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h1 class="login-title">Partner管理系统</h1>
            <p class="login-subtitle">欢迎回来，请登录您的账户</p>
          </div>
          
          <el-tabs v-model="activeTab" class="login-tabs">
            <el-tab-pane label="Keycloak登录" name="keycloak">
              <el-form :model="loginForm" :rules="rules" ref="loginForm" @submit.native.prevent="handleLogin" class="login-form">
                <el-form-item prop="username">
                  <div class="input-wrapper">
                    <el-input 
                      v-model="loginForm.username" 
                      placeholder="用户名" 
                      prefix-icon="el-icon-user"
                      class="custom-input"
                    ></el-input>
                  </div>
                </el-form-item>
                <el-form-item prop="password">
                  <div class="input-wrapper">
                    <el-input 
                      v-model="loginForm.password" 
                      type="password" 
                      placeholder="密码" 
                      prefix-icon="el-icon-lock" 
                      @keyup.enter.native="handleLogin"
                      class="custom-input"
                    ></el-input>
                  </div>
                </el-form-item>
                <el-form-item>
                  <el-button 
                    type="primary" 
                    @click="handleLogin" 
                    :loading="loading" 
                    class="login-button"
                  >
                    <span v-if="!loading">登录</span>
                    <span v-else>登录中...</span>
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
            <el-tab-pane label="vidaaaccout登录" name="vidaaaccout">
              <el-form :model="loginForm" :rules="rules" ref="loginForm2" @submit.native.prevent="handleLogin" class="login-form">
                <el-form-item prop="username">
                  <div class="input-wrapper">
                    <el-input 
                      v-model="loginForm.username" 
                      placeholder="用户名" 
                      prefix-icon="el-icon-user"
                      class="custom-input"
                    ></el-input>
                  </div>
                </el-form-item>
                <el-form-item prop="password">
                  <div class="input-wrapper">
                    <el-input 
                      v-model="loginForm.password" 
                      type="password" 
                      placeholder="密码" 
                      prefix-icon="el-icon-lock" 
                      @keyup.enter.native="handleLogin"
                      class="custom-input"
                    ></el-input>
                  </div>
                </el-form-item>
                <el-form-item>
                  <el-button 
                    type="primary" 
                    @click="handleLogin" 
                    :loading="loading" 
                    class="login-button"
                  >
                    <span v-if="!loading">登录</span>
                    <span v-else>登录中...</span>
                  </el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script>
import { login } from '@/api/auth'
import { setToken, setUser, setRoles, getRouteByRole } from '@/utils/auth'

export default {
  name: 'LoginPage',
  data() {
    return {
      activeTab: 'keycloak',
      loading: false,
      loginForm: {
        username: '',
        password: ''
      },
      rules: {
        // username: [
        //   { required: true, message: '请输入用户名', trigger: 'blur' }
        // ],
        // password: [
        //   { required: true, message: '请输入密码', trigger: 'blur' }
        // ]
      }
    }
  },
  methods: {
    async handleLogin() {
      const formRef = this.activeTab === 'keycloak' ? this.$refs.loginForm : this.$refs.loginForm2
      
      formRef.validate(async (valid) => {
        if (valid) {
          this.loading = true
          try {
            const response = await login(this.activeTab, this.loginForm)
            
            // 保存认证信息
            // 注意：响应数据结构为 { success: true, data: { user: {...}, accessToken: '...' } }
            const { user, accessToken } = response.data
            setToken(accessToken)
            setUser(user)
            
            // 角色在 user.roles 中
            const roles = user?.roles || []
            setRoles(roles)
            
            this.$message.success('登录成功')
            
            // 根据角色跳转到对应路由
            if (roles.length > 0) {
              // 处理角色名称映射（partner-admin -> partner_admin）
              const role = roles[0].replace('-', '_')
              const route = getRouteByRole(role)
              this.$router.push(route)
            } else {
              this.$message.warning('用户没有分配角色，请联系管理员')
            }
          } catch (error) {
            this.$message.error(error.response?.data?.error?.message || '登录失败')
          } finally {
            this.loading = false
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.login-container {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  overflow: hidden;
}

.background-animation {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  z-index: 0;
}

.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.5;
  animation: float 20s infinite ease-in-out;
}

.orb-1 {
  width: 400px;
  height: 400px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  top: -200px;
  left: -200px;
  animation-delay: 0s;
}

.orb-2 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  bottom: -150px;
  right: -150px;
  animation-delay: 5s;
}

.orb-3 {
  width: 350px;
  height: 350px;
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  top: 50%;
  right: 10%;
  animation-delay: 10s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  33% {
    transform: translate(30px, -30px) scale(1.1);
  }
  66% {
    transform: translate(-20px, 20px) scale(0.9);
  }
}

.login-content {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 450px;
  padding: 20px;
}

.login-card-wrapper {
  position: relative;
}

.card-glow {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
  border-radius: 12px;
  filter: blur(20px);
  opacity: 0.6;
  animation: glow 3s ease-in-out infinite alternate;
}

@keyframes glow {
  from {
    opacity: 0.4;
  }
  to {
    opacity: 0.8;
  }
}

.login-card {
  position: relative;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.logo-section {
  text-align: center;
  margin-bottom: 30px;
}

.logo-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 20px;
  color: #667eea;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.logo-icon svg {
  width: 100%;
  height: 100%;
}

.login-title {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 10px 0;
  letter-spacing: -0.5px;
}

.login-subtitle {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.login-tabs {
  margin-top: 20px;
}

.login-tabs >>> .el-tabs__header {
  margin-bottom: 25px;
}

.login-tabs >>> .el-tabs__item {
  font-weight: 500;
  font-size: 15px;
  padding: 0 20px;
}

.login-tabs >>> .el-tabs__item.is-active {
  color: #667eea;
}

.login-tabs >>> .el-tabs__active-bar {
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  height: 3px;
}

.login-form {
  margin-top: 10px;
}

.input-wrapper {
  position: relative;
}

.custom-input >>> .el-input__inner {
  height: 50px;
  border-radius: 12px;
  border: 2px solid #e0e0e0;
  padding-left: 45px;
  font-size: 15px;
  transition: all 0.3s ease;
  background: #f8f9fa;
}

.custom-input >>> .el-input__inner:focus {
  border-color: #667eea;
  background: #fff;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.custom-input >>> .el-input__prefix {
  left: 15px;
}

.custom-input >>> .el-input__prefix i {
  color: #667eea;
  font-size: 18px;
}

.login-button {
  width: 100%;
  height: 50px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  margin-top: 10px;
}

.login-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.login-button:active {
  transform: translateY(0);
}

.login-button >>> .el-loading-spinner {
  margin-top: -10px;
}

@media (max-width: 480px) {
  .login-card {
    padding: 30px 20px;
  }
  
  .login-title {
    font-size: 24px;
  }
}
</style>

