<template>
  <el-dialog
    :visible.sync="visible"
    title="分配角色"
    width="500px"
    @close="handleClose"
  >
    <el-form label-width="100px">
      <el-form-item label="用户">
        <el-input :value="user?.username" disabled></el-input>
      </el-form-item>
      <el-form-item label="角色">
        <el-checkbox-group v-model="selectedRoles">
          <el-checkbox v-for="role in availableRoles" :key="role.id" :label="role.name">{{ role.name }}</el-checkbox>
        </el-checkbox-group>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { getRoles } from '@/api/role'
import { getUser, updateUser } from '@/api/user'

export default {
  name: 'RoleAssignment',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    user: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      availableRoles: [],
      selectedRoles: []
    }
  },
  watch: {
    visible(val) {
      if (val && this.user) {
        this.loadRoles()
      }
    }
  },
  methods: {
    async loadRoles() {
      try {
        // 加载所有可用角色
        const rolesResponse = await getRoles()
        this.availableRoles = rolesResponse.data || []
        
        // 加载用户当前角色（从用户详情中获取）
        if (this.user?.id) {
          const userResponse = await getUser(this.user.id)
          const userData = userResponse.data || {}
          // 直接使用角色名称数组
          this.selectedRoles = userData.roles || []
        }
      } catch (error) {
        this.$message.error('加载角色信息失败')
        console.error(error)
      }
    },
    async handleSubmit() {
      if (!this.user?.id) {
        this.$message.error('用户信息不完整')
        return
      }
      
      this.loading = true
      try {
        // 直接更新用户的 roles 字段
        await updateUser(this.user.id, { roles: this.selectedRoles })
        this.$message.success('角色分配成功')
        this.$emit('success')
        this.handleClose()
      } catch (error) {
        this.$message.error(error.response?.data?.error?.message || '角色分配失败')
      } finally {
        this.loading = false
      }
    },
    handleClose() {
      this.$emit('update:visible', false)
      this.selectedRoles = []
    }
  }
}
</script>

