#!/bin/bash

echo "=== 启动 Partner 管理系统开发环境 ==="
echo ""

# 检查数据库连接
echo "1. 检查数据库连接..."
mysql -u root -ppassword -e "USE partner_db;" 2>&1 | head -3
if [ $? -ne 0 ]; then
    echo "⚠️  警告: 数据库连接失败，请检查数据库配置"
    echo "   可以执行: mysql -u root -p < server/sql/init.sql"
fi
echo ""

# 启动 Account Server
echo "2. 启动 Account Server (端口 3001)..."
cd account-server
npm run dev > ../logs/account-server.log 2>&1 &
ACCOUNT_SERVER_PID=$!
echo "   Account Server PID: $ACCOUNT_SERVER_PID"
cd ..
sleep 2

# 启动 Server
echo "3. 启动 Server (端口 3000)..."
cd server
npm run dev > ../logs/server.log 2>&1 &
SERVER_PID=$!
echo "   Server PID: $SERVER_PID"
cd ..
sleep 3

# 启动 Client
echo "4. 启动 Client (端口 5173)..."
cd client
npm run serve > ../logs/client.log 2>&1 &
CLIENT_PID=$!
echo "   Client PID: $CLIENT_PID"
cd ..
sleep 5

echo ""
echo "=== 服务启动完成 ==="
echo ""
echo "服务地址:"
echo "  - Client:        http://localhost:5173"
echo "  - Server API:    http://localhost:3000/api"
echo "  - Account Server: http://localhost:3001/api"
echo ""
echo "日志文件:"
echo "  - Account Server: logs/account-server.log"
echo "  - Server:        logs/server.log"
echo "  - Client:        logs/client.log"
echo ""
echo "停止服务:"
echo "  kill $ACCOUNT_SERVER_PID $SERVER_PID $CLIENT_PID"
echo ""
echo "查看日志:"
echo "  tail -f logs/account-server.log"
echo "  tail -f logs/server.log"
echo "  tail -f logs/client.log"
