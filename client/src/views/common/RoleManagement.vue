<template>
  <div class="role-management">
    <el-card>
      <div slot="header" class="card-header">
        <span>角色管理</span>
        <el-button type="primary" icon="el-icon-plus" @click="handleCreate">新增角色</el-button>
      </div>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="roles"
        style="width: 100%"
        border
      >
        <el-table-column prop="name" label="角色名称" />
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template slot-scope="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="mini" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 角色表单对话框 -->
    <role-form
      :visible.sync="dialogVisible"
      :role="currentRole"
      @success="handleSuccess"
    />
  </div>
</template>

<script>
import { getRoles, deleteRole } from '@/api/role'
import RoleForm from '@/components/RoleForm.vue'

export default {
  name: 'RoleManagement',
  components: {
    RoleForm
  },
  data() {
    return {
      loading: false,
      roles: [],
      dialogVisible: false,
      currentRole: null
    }
  },
  mounted() {
    this.loadRoles()
  },
  methods: {
    async loadRoles() {
      this.loading = true
      try {
        const response = await getRoles()
        this.roles = response.data || []
      } catch (error) {
        this.$message.error('加载角色列表失败')
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    handleCreate() {
      this.currentRole = null
      this.dialogVisible = true
    },
    handleEdit(role) {
      this.currentRole = { ...role }
      this.dialogVisible = true
    },
    handleDelete(role) {
      this.$confirm(`确定要删除角色 "${role.name}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deleteRole(role.id)
          this.$message.success('删除成功')
          this.loadRoles()
        } catch (error) {
          const message = error.response?.data?.error?.message || '删除失败'
          this.$message.error(message)
        }
      }).catch(() => {})
    },
    handleSuccess() {
      this.dialogVisible = false
      this.currentRole = null
      this.loadRoles()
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
    }
  }
}
</script>

<style scoped>
.role-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>

