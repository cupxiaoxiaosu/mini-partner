<template>
  <el-dialog
    :visible.sync="visible"
    :title="partner ? '编辑Partner' : '新增Partner'"
    width="500px"
    @close="handleClose"
  >
    <el-form :model="form" :rules="rules" ref="form" label-width="100px">
      <el-form-item label="名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入Partner名称"></el-input>
      </el-form-item>
      <el-form-item label="代码" prop="code">
        <el-input v-model="form.code" placeholder="请输入Partner代码"></el-input>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="form.status" placeholder="请选择状态">
          <el-option label="激活" value="active"></el-option>
          <el-option label="停用" value="inactive"></el-option>
        </el-select>
      </el-form-item>
    </el-form>
    <div slot="footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSubmit" :loading="loading">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { createPartner, updatePartner } from '@/api/partner'

export default {
  name: 'PartnerForm',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    partner: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      loading: false,
      form: {
        name: '',
        code: '',
        status: 'active'
      },
      rules: {
        name: [
          { required: true, message: '请输入Partner名称', trigger: 'blur' }
        ],
        code: [
          { required: true, message: '请输入Partner代码', trigger: 'blur' },
          { pattern: /^[a-zA-Z0-9-_]+$/, message: '代码只能包含字母、数字、连字符和下划线', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      }
    }
  },
  watch: {
    visible(val) {
      if (val) {
        if (this.partner) {
          this.form = {
            name: this.partner.name || '',
            code: this.partner.code || '',
            status: this.partner.status || 'active'
          }
        } else {
          this.form = {
            name: '',
            code: '',
            status: 'active'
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
            if (this.partner) {
              await updatePartner(this.partner.id, this.form)
            } else {
              await createPartner(this.form)
            }
            this.$message.success(this.partner ? '更新成功' : '创建成功')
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

