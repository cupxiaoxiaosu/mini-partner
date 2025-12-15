<template>
  <el-dialog
    :visible.sync="visible"
    title="修改密码"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="100px">
      <el-form-item label="用户">
        <el-input :value="user?.username" disabled></el-input>
      </el-form-item>
      <el-form-item label="原密码" prop="oldPassword">
        <el-input v-model="form.oldPassword" type="password" placeholder="请输入原密码"></el-input>
      </el-form-item>
      <el-form-item label="新密码" prop="newPassword">
        <el-input v-model="form.newPassword" type="password" placeholder="请输入新密码"></el-input>
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input v-model="form.confirmPassword" type="password" placeholder="请再次输入新密码"></el-input>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { changePassword } from '@/api/user'
import { getUser as getLocalUser } from '@/utils/auth'

export default {
  name: 'PasswordChange',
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
    const validateConfirmPassword = (rule, value, callback) => {
      if (value !== this.form.newPassword) {
        callback(new Error('两次输入的密码不一致'))
      } else {
        callback()
      }
    }
    
    return {
      loading: false,
      form: {
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      },
      rules: {
        oldPassword: [
          { required: true, message: '请输入原密码', trigger: 'blur' }
        ],
        newPassword: [
          { required: true, message: '请输入新密码', trigger: 'blur' },
          { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
        ],
        confirmPassword: [
          { required: true, message: '请再次输入新密码', trigger: 'blur' },
          { validator: validateConfirmPassword, trigger: 'blur' }
        ]
      }
    }
  },
  watch: {
    visible(val) {
      if (val) {
        this.form = {
          oldPassword: '',
          newPassword: '',
          confirmPassword: ''
        }
      }
    }
  },
  methods: {
    async handleSubmit() {
      this.$refs.form.validate(async (valid) => {
        if (valid) {
          this.loading = true
          try {
            const userId = this.user?.id || getLocalUser()?.id
            if (!userId) {
              this.$message.error('用户信息不完整')
              return
            }
            
            await changePassword(userId, this.form.oldPassword, this.form.newPassword)
            this.$message.success('密码修改成功')
            this.$emit('success')
            this.handleClose()
          } catch (error) {
            this.$message.error(error.response?.data?.error?.message || '密码修改失败')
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

