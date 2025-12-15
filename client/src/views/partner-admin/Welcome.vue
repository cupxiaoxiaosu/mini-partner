<template>
  <div class="welcome-page">
    <div class="welcome-header">
      <div class="welcome-greeting">
        <h1 class="welcome-title">
          <span class="greeting-text">欢迎回来，</span>
          <span class="username-text">Partner Admin</span>
        </h1>
        <p class="welcome-subtitle">您已成功登录 Partner Admin 管理界面</p>
      </div>
      <div class="welcome-decoration">
        <div class="decoration-circle circle-1"></div>
        <div class="decoration-circle circle-2"></div>
        <div class="decoration-circle circle-3"></div>
      </div>
    </div>
    
    <div class="cards-container">
      <el-card v-loading="loading" class="partner-info-card" shadow="hover">
        <div slot="header" class="card-header">
          <div class="header-icon">
            <i class="el-icon-office-building"></i>
          </div>
          <span class="header-title">当前 Partner 信息</span>
        </div>
        
        <div v-if="partner" class="partner-details">
          <div class="info-row">
            <div class="info-icon">
              <i class="el-icon-tickets"></i>
            </div>
            <div class="info-content">
              <span class="label">Partner 代码</span>
              <span class="value">{{ partner.code }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-icon">
              <i class="el-icon-s-shop"></i>
            </div>
            <div class="info-content">
              <span class="label">Partner 名称</span>
              <span class="value">{{ partner.name }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-icon">
              <i class="el-icon-circle-check"></i>
            </div>
            <div class="info-content">
              <span class="label">状态</span>
              <el-tag :type="partner.status === 'active' ? 'success' : 'info'" class="status-tag">
                {{ partner.status === 'active' ? '激活' : '停用' }}
              </el-tag>
            </div>
          </div>
          <div class="info-row">
            <div class="info-icon">
              <i class="el-icon-time"></i>
            </div>
            <div class="info-content">
              <span class="label">创建时间</span>
              <span class="value">{{ formatDate(partner.created_at) }}</span>
            </div>
          </div>
          <div class="info-row">
            <div class="info-icon">
              <i class="el-icon-refresh"></i>
            </div>
            <div class="info-content">
              <span class="label">更新时间</span>
              <span class="value">{{ formatDate(partner.updated_at) }}</span>
            </div>
          </div>
        </div>
        
        <div v-else-if="!loading && !partner" class="no-partner">
          <el-alert
            title="未找到 Partner 信息"
            type="warning"
            :closable="false"
          />
        </div>
      </el-card>
      
      <el-card class="action-card" shadow="hover">
        <div class="action-content">
          <div class="action-icon-wrapper">
            <div class="action-icon-bg">
              <i class="el-icon-user action-icon"></i>
            </div>
          </div>
          <div class="action-text">
            <h3>用户管理</h3>
            <p>管理当前 Partner 的用户列表，包括添加、编辑和删除用户</p>
          </div>
          <el-button type="primary" class="action-button" @click="goToUsers">
            <span>前往管理</span>
            <i class="el-icon-arrow-right"></i>
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import { getPartner } from '@/api/partner'
import { getUser } from '@/utils/auth'

export default {
  name: 'PartnerAdminWelcome',
  data() {
    return {
      loading: false,
      partner: null
    }
  },
  mounted() {
    this.loadPartnerInfo()
  },
  methods: {
    async loadPartnerInfo() {
      const currentUser = getUser()
      if (!currentUser || !currentUser.partner_id) {
        this.$message.warning('未找到 Partner 信息')
        return
      }
      
      this.loading = true
      try {
        const response = await getPartner(currentUser.partner_id)
        this.partner = response.data
      } catch (error) {
        this.$message.error('加载 Partner 信息失败')
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    formatDate(dateString) {
      if (!dateString) return '-'
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    },
    goToUsers() {
      this.$router.push('/partner_admin/users')
    }
  }
}
</script>

<style scoped>
.welcome-page {
  padding: 0;
  animation: fadeIn 0.6s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.welcome-header {
  position: relative;
  background: linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%);
  border-radius: 20px;
  padding: 40px;
  margin-bottom: 30px;
  overflow: hidden;
}

.welcome-greeting {
  position: relative;
  z-index: 2;
}

.welcome-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 10px 0;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: baseline;
}

.greeting-text {
  font-weight: 500;
}

.username-text {
  font-weight: 700;
}

.welcome-subtitle {
  color: #666;
  font-size: 16px;
  margin: 0;
}

.welcome-decoration {
  position: absolute;
  top: 0;
  right: 0;
  width: 200px;
  height: 200px;
  pointer-events: none;
}

.decoration-circle {
  position: absolute;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(79, 172, 254, 0.2), rgba(0, 242, 254, 0.2));
  animation: float 6s ease-in-out infinite;
}

.circle-1 {
  width: 80px;
  height: 80px;
  top: -20px;
  right: 20px;
  animation-delay: 0s;
}

.circle-2 {
  width: 60px;
  height: 60px;
  top: 40px;
  right: 80px;
  animation-delay: 2s;
}

.circle-3 {
  width: 40px;
  height: 40px;
  top: 100px;
  right: 40px;
  animation-delay: 4s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(10px, -10px) scale(1.1);
  }
}

.cards-container {
  display: grid;
  grid-template-columns: 1fr;
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
}

.partner-info-card {
  background: #fff;
  border-radius: 16px;
  border: none;
  transition: all 0.3s ease;
  overflow: hidden;
}

.partner-info-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(79, 172, 254, 0.15);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0;
  border: none;
  margin-bottom: 20px;
}

.header-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 20px;
}

.header-title {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.partner-details {
  padding: 10px 0;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  margin-bottom: 12px;
  background: linear-gradient(135deg, rgba(79, 172, 254, 0.05) 0%, rgba(0, 242, 254, 0.05) 100%);
  border-radius: 12px;
  border-left: 4px solid transparent;
  transition: all 0.3s ease;
}

.info-row:hover {
  border-left-color: #4facfe;
  background: linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%);
  transform: translateX(4px);
}

.info-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  flex-shrink: 0;
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.label {
  font-size: 12px;
  color: #999;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

.value {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.status-tag {
  font-weight: 600;
  padding: 4px 12px;
  border-radius: 6px;
}

.no-partner {
  padding: 40px 20px;
  text-align: center;
}

.action-card {
  background: linear-gradient(135deg, #fff 0%, #f8f9fa 100%);
  border-radius: 16px;
  border: 2px solid rgba(79, 172, 254, 0.1);
  transition: all 0.3s ease;
  overflow: hidden;
}

.action-card:hover {
  transform: translateY(-4px);
  border-color: rgba(79, 172, 254, 0.3);
  box-shadow: 0 12px 40px rgba(79, 172, 254, 0.15);
}

.action-content {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 10px 0;
}

.action-icon-wrapper {
  flex-shrink: 0;
}

.action-icon-bg {
  width: 80px;
  height: 80px;
  border-radius: 20px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(79, 172, 254, 0.3);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 8px 20px rgba(79, 172, 254, 0.3);
  }
  50% {
    transform: scale(1.05);
    box-shadow: 0 12px 30px rgba(79, 172, 254, 0.4);
  }
}

.action-icon {
  font-size: 40px;
  color: #fff;
}

.action-text {
  flex: 1;
}

.action-text h3 {
  margin: 0 0 8px 0;
  color: #333;
  font-size: 22px;
  font-weight: 600;
}

.action-text p {
  margin: 0;
  color: #666;
  font-size: 14px;
  line-height: 1.6;
}

.action-button {
  height: 48px;
  padding: 0 24px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  border: none;
  box-shadow: 0 4px 15px rgba(79, 172, 254, 0.4);
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(79, 172, 254, 0.5);
}

.action-button i {
  transition: transform 0.3s ease;
}

.action-button:hover i {
  transform: translateX(4px);
}

@media (min-width: 768px) {
  .cards-container {
    grid-template-columns: 2fr 1fr;
  }
  
  .welcome-title {
    font-size: 42px;
  }
}

@media (max-width: 767px) {
  .welcome-header {
    padding: 30px 20px;
  }
  
  .welcome-title {
    font-size: 28px;
  }
  
  .action-content {
    flex-direction: column;
    text-align: center;
  }
  
  .action-button {
    width: 100%;
    justify-content: center;
  }
}
</style>

