#!/bin/bash

# Partner管理系统 - 环境变量文件设置脚本

echo "🚀 Partner管理系统 - 环境变量文件设置"
echo "=========================================="
echo ""

# 检查 .env.example 是否存在
if [ ! -f ".env.example" ]; then
    echo "❌ 错误: .env.example 文件不存在"
    exit 1
fi

# 创建环境变量文件
create_env_file() {
    local env=$1
    local file=".env.${env}"
    
    if [ -f "$file" ]; then
        echo "⚠️  $file 已存在，跳过创建"
        return
    fi
    
    cp .env.example "$file"
    echo "✅ 已创建 $file"
}

# 创建不同环境的配置文件
echo "📝 创建环境变量文件..."
create_env_file "development"
create_env_file "production"
create_env_file "test"

echo ""
echo "✨ 完成！"
echo ""
echo "📋 下一步："
echo "   1. 编辑 .env.development 配置开发环境"
echo "   2. 编辑 .env.production 配置生产环境（⚠️ 包含敏感信息）"
echo "   3. 编辑 .env.test 配置测试环境"
echo ""
echo "💡 提示："
echo "   - 开发环境: npm run dev 或 npm run start:dev"
echo "   - 生产环境: npm run start 或 npm run start:prod"
echo "   - 测试环境: npm run start:test"
echo ""

