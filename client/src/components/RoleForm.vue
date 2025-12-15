<template>
  <el-dialog
    :visible.sync="visible"
    :title="role ? '编辑角色' : '新增角色'"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="100px">
      <el-form-item label="角色名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入角色名称"></el-input>
      </el-form-item>
      <el-form-item label="描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入角色描述"
        ></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { createRole, updateRole } from '@/api/role'

export default {
  name: 'RoleForm',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    role: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      form: {
        name: '',
        description: ''
      },
      rules: {
        name: [
          { required: true, message: '请输入角色名称', trigger: 'blur' }
        ],
        description: [
          { required: true, message: '请输入角色描述', trigger: 'blur' }
        ]
      }
    }
  },
  watch: {
    visible(val) {
      if (val) {
        if (this.role) {
          this.form = {
            name: this.role.name || '',
            description: this.role.description || ''
          }
        } else {
          this.form = {
            name: '',
            description: ''
          }
        }
      }
    }
  },
  methods: {
    handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.loading = true
          try {
            if (this.role) {
              await updateRole(this.role.id, this.form)
            } else {
              await createRole(this.form)
            }
            this.$message.success(this.role ? '更新成功' : '创建成功')
            this.$emit('success')
            this.handleClose()
          } catch (error) {
            this.$message.error(error.response?.data?.error?.message || '操作失败')
          } finally {
            this.loading = false
          }
        }
      })
    },
    handleClose() {
      this.$emit('update:visible', false)
      this.$refs.form?.resetFields()
    }
  }
}
</script>

