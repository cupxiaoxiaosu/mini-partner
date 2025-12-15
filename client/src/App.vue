<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App'
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #f5f7fa;
  color: #333;
  line-height: 1.6;
}

#app {
  min-height: 100vh;
}
.layout-container {
  height: 100%;
}
.el-container.is-vertical {
  height: 100%;
}
/* 全局卡片样式优化 */
.el-card {
  border-radius: 16px !important;
  border: none !important;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08) !important;
  transition: all 0.3s ease !important;
}

.el-card:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12) !important;
}

/* 全局按钮样式优化 */
.el-button {
  border-radius: 8px !important;
  font-weight: 500 !important;
  transition: all 0.3s ease !important;
}

.el-button--primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border: none !important;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4) !important;
}

.el-button--primary:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5) !important;
}

/* 全局输入框样式优化 */
.el-input__inner {
  border-radius: 8px !important;
  transition: all 0.3s ease !important;
}

.el-input__inner:focus {
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1) !important;
}

/* 全局表格样式优化 */
.el-table {
  border-radius: 12px !important;
  overflow: hidden !important;
}

.el-table th {
  background: #f8f9fa !important;
  color: #333 !important;
  font-weight: 600 !important;
}

.el-table--striped .el-table__body tr.el-table__row--striped td {
  background: #fafbfc !important;
}

.el-table__row:hover {
  background: rgba(79, 172, 254, 0.05) !important;
}

/* 全局标签样式优化 */
.el-tag {
  border-radius: 6px !important;
  border: none !important;
  font-weight: 500 !important;
}

/* 全局对话框样式优化 */
.el-dialog {
  border-radius: 16px !important;
  overflow: hidden !important;
}

.el-dialog__header {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  padding: 20px 24px !important;
}

.el-dialog__title {
  font-weight: 600 !important;
  font-size: 18px !important;
}

/* 全局消息提示样式优化 */
.el-message {
  border-radius: 12px !important;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15) !important;
}

/* 全局加载动画优化 */
.el-loading-mask {
  background-color: rgba(255, 255, 255, 0.9) !important;
  backdrop-filter: blur(4px) !important;
}

/* 全局滚动条美化 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.3);
  border-radius: 4px;
  transition: background 0.3s ease;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.5);
}

/* 全局选择文本颜色 */
::selection {
  background: rgba(79, 172, 254, 0.3);
  color: #333;
}

/* 全局过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}

/* 响应式优化 */
@media (max-width: 768px) {
  .el-card {
    border-radius: 12px !important;
  }
  
  .el-button {
    padding: 10px 16px !important;
  }
}
</style>

