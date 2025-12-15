<template>
  <div class="user-management">
    <div class="page-header">
      <div class="header-content">
        <div class="header-left">
          <div class="header-icon-wrapper">
            <i class="el-icon-user header-icon"></i>
          </div>
          <div class="header-text">
            <h1 class="page-title">{{ partnerName ? `${partnerName} - 用户管理` : '用户管理' }}</h1>
            <p class="page-subtitle">管理用户账户、角色和权限</p>
          </div>
        </div>
        <el-button type="primary" class="create-button" icon="el-icon-plus" @click="handleCreate">
          <span>新增用户</span>
        </el-button>
      </div>
    </div>

    <el-card class="table-card" shadow="hover">
      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="users"
        class="custom-table"
        stripe
        :header-cell-style="{ background: '#f8f9fa', color: '#333', fontWeight: '600' }"
      >
        <el-table-column prop="id" label="ID" width="80" align="center">
          <template slot-scope="scope">
            <span class="id-badge">{{ scope.row.id }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" width="150">
          <template slot-scope="scope">
            <div class="username-cell">
              <div class="user-avatar-small">
                <i class="el-icon-user"></i>
              </div>
              <span>{{ scope.row.username }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="200">
          <template slot-scope="scope">
            <div class="email-cell">
              <i class="el-icon-message"></i>
              <span>{{ scope.row.email }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="full_name" label="姓名" min-width="150" />
        <el-table-column label="角色" width="200">
          <template slot-scope="scope">
            <div class="roles-cell">
              <el-tag 
                v-for="role in scope.row.roles" 
                :key="role" 
                class="role-tag"
                :type="getRoleTagType(role)"
              >
                {{ role }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="320" fixed="right" align="center">
          <template slot-scope="scope">
            <div class="action-buttons">
              <el-button size="mini" class="action-btn edit-btn" @click="handleEdit(scope.row)">
                <i class="el-icon-edit"></i>
                <span>编辑</span>
              </el-button>
              <el-button size="mini" type="warning" class="action-btn role-btn" @click="handleAssignRoles(scope.row)">
                <i class="el-icon-user-solid"></i>
                <span>角色</span>
              </el-button>
              <el-button size="mini" type="info" class="action-btn password-btn" @click="handleChangePassword(scope.row)">
                <i class="el-icon-lock"></i>
                <span>密码</span>
              </el-button>
              <el-button size="mini" type="danger" class="action-btn delete-btn" @click="handleDelete(scope.row)">
                <i class="el-icon-delete"></i>
                <span>删除</span>
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 用户表单对话框 -->
    <user-form
      :visible.sync="userDialogVisible"
      :user="currentUser"
      :partner-id="partnerId"
      @success="handleSuccess"
    />

    <!-- 分配角色对话框 -->
    <role-assignment
      :visible.sync="roleDialogVisible"
      :user="currentUser"
      @success="handleSuccess"
    />

    <!-- 修改密码对话框 -->
    <password-change
      :visible.sync="passwordDialogVisible"
      :user="currentUser"
      @success="handlePasswordSuccess"
    />
  </div>
</template>

<script>
import { getUsers, deleteUser } from '@/api/user'
import { getUser } from '@/utils/auth'
import UserForm from '@/components/UserForm.vue'
import RoleAssignment from '@/components/RoleAssignment.vue'
import PasswordChange from '@/components/PasswordChange.vue'

export default {
  name: 'UserManagement',
  components: {
    UserForm,
    RoleAssignment,
    PasswordChange
  },
  data() {
    return {
      loading: false,
      users: [],
      partnerId: null,
      partnerName: '',
      userDialogVisible: false,
      roleDialogVisible: false,
      passwordDialogVisible: false,
      currentUser: null
    }
  },
  mounted() {
    // 如果是 partner_admin 用户，自动使用其 partner_id
    if (this.$route.path.includes('partner_admin')) {
      const currentUser = getUser()
      if (currentUser && currentUser.partner_id) {
        this.partnerId = currentUser.partner_id
        this.partnerName = currentUser.partner_name || `Partner ${currentUser.partner_id}`
      }
    } else {
      // 从路由参数获取partner信息（用于 keycloak_user）
      this.partnerId = this.$route.query.partnerId
      this.partnerName = this.$route.query.partnerName || ''
    }
    this.loadUsers()
  },
  watch: {
    '$route'(to) {
      // 如果是 partner_admin 用户，始终使用其 partner_id
      if (to.path.includes('partner_admin')) {
        const currentUser = getUser()
        if (currentUser && currentUser.partner_id) {
          this.partnerId = currentUser.partner_id
          this.partnerName = currentUser.partner_name || `Partner ${currentUser.partner_id}`
        }
      } else {
        // 从路由参数获取partner信息（用于 keycloak_user）
        this.partnerId = to.query.partnerId
        this.partnerName = to.query.partnerName || ''
      }
      this.loadUsers()
    }
  },
  methods: {
    async loadUsers() {
      this.loading = true
      try {
        const params = this.partnerId ? { partnerId: this.partnerId } : {}
        const response = await getUsers(params)
        this.users = response.data || []
      } catch (error) {
        this.$message.error('加载用户列表失败')
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    getRoleTagType(role) {
      const roleTypes = {
        'keycloak_admin': 'danger',
        'keycloak_user': 'warning',
        'partner_admin': 'primary',
        'partner_user': 'success'
      }
      return roleTypes[role] || 'info'
    },
    handleCreate() {
      this.currentUser = null
      this.userDialogVisible = true
    },
    handleEdit(user) {
      this.currentUser = { ...user }
      this.userDialogVisible = true
    },
    handleAssignRoles(user) {
      this.currentUser = { ...user }
      this.roleDialogVisible = true
    },
    handleChangePassword(user) {
      this.currentUser = { ...user }
      this.passwordDialogVisible = true
    },
    handleDelete(user) {
      this.$confirm(`确定要删除用户 "${user.username}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteUser(user.id)
          this.$message.success('删除成功')
          this.loadUsers()
        } catch (error) {
          const message = error.response?.data?.error?.message || '删除失败'
          this.$message.error(message)
        }
      }).catch(() => {})
    },
    handleSuccess() {
      this.userDialogVisible = false
      this.roleDialogVisible = false
      this.currentUser = null
      this.loadUsers()
    },
    handlePasswordSuccess() {
      this.passwordDialogVisible = false
      this.currentUser = null
      this.$message.success('密码修改成功')
    }
  }
}
</script>

<style scoped>
.user-management {
  padding: 0;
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

.page-header {
  background: linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 24px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.header-icon-wrapper {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(79, 172, 254, 0.3);
}

.header-icon {
  font-size: 28px;
  color: #fff;
}

.header-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  color: #333;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.create-button {
  height: 44px;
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

.create-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(79, 172, 254, 0.5);
}

.table-card {
  border-radius: 16px;
  border: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.custom-table {
  border-radius: 12px;
  overflow: hidden;
}

.custom-table >>> .el-table__body-wrapper {
  border-radius: 12px;
}

.id-badge {
  display: inline-block;
  padding: 4px 12px;
  background: linear-gradient(135deg, rgba(79, 172, 254, 0.1) 0%, rgba(0, 242, 254, 0.1) 100%);
  border-radius: 6px;
  font-weight: 600;
  color: #4facfe;
  font-size: 13px;
}

.username-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar-small {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 14px;
  flex-shrink: 0;
}

.email-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
}

.email-cell i {
  color: #4facfe;
  font-size: 16px;
}

.roles-cell {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.role-tag {
  border-radius: 6px;
  font-weight: 500;
  padding: 4px 10px;
  font-size: 12px;
  border: none;
}

.action-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.action-btn {
  border-radius: 8px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.3s ease;
  border: none;
}

.action-btn i {
  font-size: 14px;
}

.edit-btn {
  background: rgba(79, 172, 254, 0.1);
  color: #4facfe;
}

.edit-btn:hover {
  background: rgba(79, 172, 254, 0.2);
  transform: translateY(-2px);
}

.role-btn {
  background: rgba(255, 193, 7, 0.1);
  color: #ffc107;
}

.role-btn:hover {
  background: rgba(255, 193, 7, 0.2);
  transform: translateY(-2px);
}

.password-btn {
  background: rgba(108, 117, 125, 0.1);
  color: #6c757d;
}

.password-btn:hover {
  background: rgba(108, 117, 125, 0.2);
  transform: translateY(-2px);
}

.delete-btn {
  background: rgba(220, 53, 69, 0.1);
  color: #dc3545;
}

.delete-btn:hover {
  background: rgba(220, 53, 69, 0.2);
  transform: translateY(-2px);
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .create-button {
    width: 100%;
    justify-content: center;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .action-btn {
    width: 100%;
    justify-content: center;
  }
}
</style>

