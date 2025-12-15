<template>
  <div class="partner-management">
    <el-card>
      <div slot="header" class="card-header">
        <span>Partner管理</span>
        <el-button type="primary" icon="el-icon-plus" @click="handleCreate">新增Partner</el-button>
      </div>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-select v-model="filters.status" placeholder="状态筛选" clearable style="width: 150px" @change="loadPartners">
          <el-option label="全部" value="" />
          <el-option label="激活" value="active" />
          <el-option label="停用" value="inactive" />
        </el-select>
        <el-button icon="el-icon-refresh" @click="loadPartners">刷新</el-button>
      </div>

      <!-- 表格 -->
      <el-table
        v-loading="loading"
        :data="partners"
        style="width: 100%; margin-top: 20px"
        border
      >
        <el-table-column prop="code" label="代码" width="150" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="status" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">
              {{ scope.row.status === 'active' ? '激活' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template slot-scope="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column prop="updated_at" label="更新时间" width="180">
          <template slot-scope="scope">
            {{ formatDate(scope.row.updated_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right">
          <template slot-scope="scope">
            <el-button size="mini" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button size="mini" type="info" @click="handleManageUsers(scope.row)">用户管理</el-button>
            <el-button size="mini" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 编辑/新增对话框 -->
    <partner-form
      :visible.sync="dialogVisible"
      :partner="currentPartner"
      @success="handleSuccess"
    />
  </div>
</template>

<script>
import { getPartners, deletePartner } from '@/api/partner'
import PartnerForm from '@/components/PartnerForm.vue'

export default {
  name: 'PartnerManagement',
  components: {
    PartnerForm
  },
  data() {
    return {
      loading: false,
      partners: [],
      filters: {
        status: ''
      },
      dialogVisible: false,
      currentPartner: null
    }
  },
  mounted() {
    this.loadPartners()
  },
  methods: {
    async loadPartners() {
      this.loading = true
      try {
        const response = await getPartners(this.filters.status ? { status: this.filters.status } : {})
        this.partners = response.data || []
      } catch (error) {
        this.$message.error('加载Partner列表失败')
        console.error(error)
      } finally {
        this.loading = false
      }
    },
    handleCreate() {
      this.currentPartner = null
      this.dialogVisible = true
    },
    handleEdit(partner) {
      this.currentPartner = { ...partner }
      this.dialogVisible = true
    },
    handleManageUsers(partner) {
      // 跳转到用户管理页面，传递partner信息
      const currentPath = this.$route.path
      let targetPath = '/keycloak_user/users'
      if (currentPath.includes('partner_admin')) {
        targetPath = '/partner_admin/users'
      }
      this.$router.push({
        path: targetPath,
        query: { partnerId: partner.id, partnerName: partner.name }
      })
    },
    handleDelete(partner) {
      this.$confirm(`确定要删除Partner "${partner.name}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async () => {
        try {
          await deletePartner(partner.id)
          this.$message.success('删除成功')
          this.loadPartners()
        } catch (error) {
          const message = error.response?.data?.error?.message || '删除失败'
          this.$message.error(message)
        }
      }).catch(() => {})
    },
    handleSuccess() {
      this.dialogVisible = false
      this.currentPartner = null
      this.loadPartners()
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
.partner-management {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
</style>

