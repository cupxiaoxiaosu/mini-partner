<template>
  <div class="demo-page">
    <el-card>
      <h2>Demo 页面</h2>
      <p>这是 Partner Admin 和 Partner User 的公共 Demo 页面</p>
      <el-button type="primary" @click="handleClick">点击测试</el-button>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'DemoPage',
  methods: {
    handleClick() {
      this.$message.success('Demo 页面功能正常')
    }
  }
}
</script>

<style scoped>
.demo-page {
  padding: 20px;
}
</style>

