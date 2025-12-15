<template>
  <div class="profile-page">
    <el-card>
      <div slot="header">
        <span>个人信息</span>
      </div>

      <el-form :model="userForm" label-width="100px" style="max-width: 600px">
        <el-form-item label="用户名">
          <el-input v-model="userForm.username" disabled></el-input>
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="userForm.email"></el-input>
        </el-form-item>
        <el-form-item label="姓名">
          <el-input v-model="userForm.full_name"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
          <el-button @click="handleChangePassword">修改密码</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 修改密码对话框 -->
    <password-change
      :visible.sync="passwordDialogVisible"
      :user="userForm"
      @success="handlePasswordSuccess"
    />
  </div>
</template>

<script>
import { getUser, updateUser } from '@/api/user'
import { getUser as getLocalUser, setUser } from '@/utils/auth'
import PasswordChange from '@/components/PasswordChange.vue'

export default {
  name: 'Profile',
  components: {
    PasswordChange
  },
  data() {
    return {
      saving: false,
      passwordDialogVisible: false,
      userForm: {
        username: '',
        email: '',
        full_name: ''
      }
    }
  },
  mounted() {
    this.loadUserInfo()
  },
  methods: {
    async loadUserInfo() {
      const localUser = getLocalUser()
      if (localUser) {
        this.userForm = {
          username: localUser.username || '',
          email: localUser.email || '',
          full_name: localUser.full_name || ''
        }
      }
      
      try {
        const response = await getUser(localUser?.id)
        if (response.data) {
          this.userForm = {
            username: response.data.username || this.userForm.username,
            email: response.data.email || this.userForm.email,
            full_name: response.data.full_name || this.userForm.full_name
          }
        }
      } catch (error) {
        console.error('获取用户信息失败:', error)
      }
    },
    async handleSave() {
      this.saving = true
      try {
        const localUser = getLocalUser()
        await updateUser(localUser?.id, {
          email: this.userForm.email,
          full_name: this.userForm.full_name
        })
        
        // 更新本地用户信息
        const updatedUser = {
          ...localUser,
          email: this.userForm.email,
          full_name: this.userForm.full_name
        }
        setUser(updatedUser)
        
        this.$message.success('保存成功')
      } catch (error) {
        this.$message.error(error.response?.data?.error?.message || '保存失败')
      } finally {
        this.saving = false
      }
    },
    handleChangePassword() {
      this.passwordDialogVisible = true
    },
    handlePasswordSuccess() {
      this.passwordDialogVisible = false
      this.$message.success('密码修改成功')
    }
  }
}
</script>

<style scoped>
.profile-page {
  padding: 20px;
}
</style>

