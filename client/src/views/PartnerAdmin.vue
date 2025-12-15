<template>
  <div class="layout-container">
    <el-container>
      <el-header class="header">
        <div class="header-content">
          <div class="header-left">
            <div class="logo-wrapper">
              <div class="logo-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h2>Partner Admin</h2>
            </div>
          </div>
          <div class="header-right">
            <div class="user-avatar">
              <i class="el-icon-user-solid"></i>
            </div>
            <div class="user-info-wrapper">
              <span class="user-name">{{ user?.username }}</span>
              <span class="user-role">管理员</span>
            </div>
            <el-button type="text" class="logout-btn" @click="handleLogout">
              <i class="el-icon-switch-button"></i>
              <span>退出</span>
            </el-button>
          </div>
        </div>
      </el-header>
      <el-container>
        <el-aside width="240px" class="aside">
          <div class="sidebar-header">
            <span>导航菜单</span>
          </div>
          <el-menu
            :default-active="activeMenu"
            router
            class="custom-menu"
            background-color="transparent"
            text-color="rgba(255, 255, 255, 0.8)"
            active-text-color="#fff"
          >
            <el-menu-item index="/partner_admin/welcome" class="menu-item">
              <i class="el-icon-s-home"></i>
              <span slot="title">欢迎</span>
            </el-menu-item>
            <el-menu-item index="/partner_admin/users" class="menu-item">
              <i class="el-icon-user"></i>
              <span slot="title">用户管理</span>
            </el-menu-item>
            <el-menu-item index="/partner_admin/demo" class="menu-item">
              <i class="el-icon-s-marketing"></i>
              <span slot="title">Demo</span>
            </el-menu-item>
          </el-menu>
        </el-aside>
        <el-main class="main">
          <div class="main-content">
            <router-view />
          </div>
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import { logout } from '@/api/auth'
import { clearAuth, getUser } from '@/utils/auth'

export default {
  name: 'PartnerAdmin',
  data() {
    return {
      user: null
    }
  },
  computed: {
    activeMenu() {
      return this.$route.path
    }
  },
  mounted() {
    this.user = getUser()
  },
  methods: {
    async handleLogout() {
      try {
        await logout()
      } catch (error) {
        console.error('Logout error:', error)
      } finally {
        clearAuth()
        this.$router.push('/login')
        this.$message.success('已退出登录')
      }
    }
  }
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  overflow: hidden;
}

.header {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #fff;
  padding: 0;
  box-shadow: 0 2px 20px rgba(79, 172, 254, 0.3);
  position: relative;
  z-index: 100;
}

.header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(%23grid)"/></svg>');
  opacity: 0.3;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30px;
  height: 100%;
  position: relative;
  z-index: 1;
}

.header-left {
  display: flex;
  align-items: center;
}

.logo-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  width: 36px;
  height: 36px;
  color: #fff;
  animation: rotate 20s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.logo-icon svg {
  width: 100%;
  height: 100%;
}

.header-left h2 {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.user-avatar:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.05);
}

.user-avatar i {
  font-size: 20px;
  color: #fff;
}

.user-info-wrapper {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
}

.user-role {
  font-size: 12px;
  opacity: 0.8;
  line-height: 1.2;
}

.logout-btn {
  color: #fff;
  padding: 8px 16px;
  border-radius: 8px;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.aside {
  background: linear-gradient(180deg, #4facfe 0%, #00f2fe 100%);
  box-shadow: 2px 0 20px rgba(79, 172, 254, 0.2);
  position: relative;
  overflow: hidden;
}

.aside::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at top right, rgba(255, 255, 255, 0.1), transparent 70%);
  pointer-events: none;
}

.sidebar-header {
  padding: 20px 24px;
  font-size: 12px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  text-transform: uppercase;
  letter-spacing: 1px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.custom-menu {
  border: none;
  padding: 10px 0;
}

.custom-menu >>> .el-menu-item {
  height: 56px;
  line-height: 56px;
  margin: 4px 12px;
  border-radius: 12px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.custom-menu >>> .el-menu-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #fff;
  transform: scaleY(0);
  transition: transform 0.3s ease;
}

.custom-menu >>> .el-menu-item:hover {
  background: rgba(255, 255, 255, 0.1) !important;
  transform: translateX(4px);
}

.custom-menu >>> .el-menu-item.is-active {
  background: rgba(255, 255, 255, 0.2) !important;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.custom-menu >>> .el-menu-item.is-active::before {
  transform: scaleY(1);
}

.custom-menu >>> .el-menu-item i {
  margin-right: 12px;
  font-size: 18px;
  width: 20px;
}

.main {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 0;
  overflow-y: auto;
}

.main-content {
  padding: 30px;
  min-height: 100%;
  animation: fadeIn 0.4s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 滚动条美化 */
.main::-webkit-scrollbar {
  width: 8px;
}

.main::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
}

.main::-webkit-scrollbar-thumb {
  background: rgba(79, 172, 254, 0.3);
  border-radius: 4px;
}

.main::-webkit-scrollbar-thumb:hover {
  background: rgba(79, 172, 254, 0.5);
}
</style>

