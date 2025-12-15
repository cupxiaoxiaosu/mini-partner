<template>
  <el-dialog
    :visible.sync="visible"
    :title="user ? '编辑用户' : '新增用户'"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="100px">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="form.username" :disabled="!!user" placeholder="请输入用户名"></el-input>
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" placeholder="请输入邮箱"></el-input>
      </el-form-item>
      <el-form-item label="姓名" prop="full_name">
        <el-input v-model="form.full_name" placeholder="请输入姓名"></el-input>
      </el-form-item>
      <el-form-item v-if="!user" label="密码" prop="password">
        <el-input v-model="form.password" type="password" placeholder="请输入密码"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { createUser, updateUser } from '@/api/user'

export default {
  name: 'UserForm',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    user: {
      type: Object,
      default: null
    },
    partnerId: {
      type: String,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      form: {
        username: '',
        email: '',
        full_name: '',
        password: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' }
        ],
        email: [
          { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
        ]
      }
    }
  },
  watch: {
    visible(val) {
      if (val) {
        if (this.user) {
          this.form = {
            username: this.user.username || '',
            email: this.user.email || '',
            full_name: this.user.full_name || '',
            password: ''
          }
          // 编辑时不需要密码验证
          this.rules.password = []
        } else {
          this.form = {
            username: '',
            email: '',
            full_name: '',
            password: ''
          }
          // 新增时需要密码验证
          this.rules.password = [
            { required: true, message: '请输入密码', trigger: 'blur' },
            { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
          ]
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
            const data = {
              email: this.form.email,
              full_name: this.form.full_name
            }
            
            if (this.user) {
              // 编辑用户
              await updateUser(this.user.id, data)
            } else {
              // 创建用户
              data.username = this.form.username
              data.password = this.form.password
              // 如果有partnerId，添加到请求数据中
              if (this.partnerId) {
                data.partner_id = this.partnerId
              }
              await createUser(data)
            }
            this.$message.success(this.user ? '更新成功' : '创建成功')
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

